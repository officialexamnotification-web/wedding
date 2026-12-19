import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'node:url';
import {defineConfig, type Plugin} from 'vite';
import { STUDIO_THEMES } from './src/data/studioData.ts';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const siteOrigin = 'https://nimantrancards.in';
const seoPagesDir = path.resolve(projectRoot, 'card-studio/public/card-studio-assets');

function escapeXml(value: string) {
  return value.replace(/[<>&"']/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    '"': '&quot;',
    "'": '&apos;',
  })[character]!);
}

const siteSeoFiles: Plugin = {
  name: 'site-seo-files',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const pathname = new URL(req.url || '/', 'http://localhost').pathname;
      const pageSlug = pathname.replace(/^\/+|\/+$/g, '');
      if (!/^[a-z0-9-]+$/i.test(pageSlug)) return next();

      const sourcePath = path.join(seoPagesDir, pageSlug, 'index.html');
      try {
        const html = readFileSync(sourcePath, 'utf8');
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(html);
      } catch (error) {
        if ((error as { code?: string }).code === 'ENOENT') return next();
        throw error;
      }
    });
  },
  generateBundle() {
    const staticPages = readdirSync(seoPagesDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => {
        const sourcePath = path.join(seoPagesDir, entry.name, 'index.html');
        try {
          const html = readFileSync(sourcePath, 'utf8');
          const canonical = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/i)?.[1];
          const robots = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']+)["']/i)?.[1] || '';
          if (!canonical || /noindex/i.test(robots)) return null;
          if (new URL(canonical).origin !== siteOrigin) {
            throw new Error(`SEO page canonical must use ${siteOrigin}: ${sourcePath}`);
          }
          this.emitFile({ type: 'asset', fileName: `${entry.name}/index.html`, source: html });
          return canonical;
        } catch (error) {
          if ((error as { code?: string }).code === 'ENOENT') return null;
          throw error;
        }
      })
      .filter((url): url is string => Boolean(url));

    const themePages = STUDIO_THEMES.map((theme) => `${siteOrigin}/${theme.slug.replace(/^\/+/, '')}`);
    const standalonePages = STUDIO_THEMES.flatMap((theme) =>
      theme.standalonePagePath
        ? [`${siteOrigin}${theme.standalonePagePath.replace(/\/$/, '')}`]
        : [],
    );
    const urls = [...new Set([`${siteOrigin}/`, `${siteOrigin}/card-studio/`, ...staticPages, ...themePages, ...standalonePages])];
    const sitemap = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
      '</urlset>',
      '',
    ].join('\n');
    const robots = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      '',
      `Sitemap: ${siteOrigin}/sitemap.xml`,
      '',
    ].join('\n');

    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    this.emitFile({
      type: 'asset',
      fileName: 'site-pages.css',
      source: readFileSync(path.join(seoPagesDir, 'site-pages.css'), 'utf8'),
    });
  },
};

const invitePages: Plugin = {
  name: 'invite-html',
  apply: 'build',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const home = bundle['index.html'];
      if (home?.type !== 'asset') throw new Error('Missing built homepage');
      const shell = String(home.source);
      for (const theme of STUDIO_THEMES) {
        if (!theme.slug.startsWith('invites/')) continue;
        const url = siteOrigin + '/' + theme.slug;
        const title = escapeXml(theme.name + ' (' + theme.nameHi + ') — Free Digital Invite | NIMANTRAN');
        const description = escapeXml(theme.name + ' — ' + theme.tagline);
        const image = escapeXml(new URL(theme.coverPosterUrl || theme.image, siteOrigin).href);
        const intro = [
          '<main style="max-width:44rem;margin:3rem auto;padding:1rem">',
          '<h1>' + escapeXml(theme.name) + '</h1>',
          '<p>' + escapeXml(theme.description) + '</p>',
          '<ul>' + theme.deliverables.map(item => '<li>' + escapeXml(item) + '</li>').join('') + '</ul>',
          '<a href="/">Explore all invitation templates</a></main>',
        ].join('');
        const source = shell
          .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
          .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, '$1' + url)
          .replace(/(<meta\s+(?:name="description"|property="og:description")\s+content=")[^"]*/g, (_, prefix) => prefix + description)
          .replace(/<meta property="og:title"[^>]*>/, () => '<meta property="og:title" content="' + title + '"><meta property="og:image" content="' + image + '">')
          .replace('<div id="root"></div>', () => '<div id="root">' + intro + '</div>');
        if (!source.includes('rel="canonical" href="' + url + '"') || !source.includes(intro) || !source.includes(description)) {
          throw new Error('Incomplete template HTML for ' + theme.slug);
        }
        this.emitFile({ type: 'asset', fileName: theme.slug + '.html', source });
      }
    },
  },
};

const standaloneCardPages: Plugin = {
  name: 'standalone-card-pages',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const pathname = new URL(req.url || '/', 'http://localhost').pathname;
      const match = pathname.match(/^\/cards\/(vrindavan-mandir-walk-in|tides-of-love-goa|shubho-drishti|kaagaz-paper-walk|devbhoomi-sangam)(?:\/index\.html|\/)?$/);
      if (!match) return next();

      const sourcePath = path.join(projectRoot, 'card-studio', 'public', 'cards', match[1], 'index.html');
      try {
        // These custom routes serve standalone HTML pages outside Vite's normal
        // public-file pipeline. Transform them so the Vite client can reload an
        // already-open embedded card preview when its source HTML changes.
        const html = await server.transformIndexHtml(pathname, readFileSync(sourcePath, 'utf8'));
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(html);
      } catch (error) {
        if ((error as { code?: string }).code === 'ENOENT') return next();
        throw error;
      }
    });
  },
};

// Match Vercel's Card Studio rewrites before Vite's homepage fallback.
function installStudioRoutes(server: Pick<import('vite').ViteDevServer, 'middlewares'>) {
  server.middlewares.use((req, _res, next) => {
    const { pathname, search } = new URL(req.url || '/', 'http://localhost');
    if (/^\/card-studio(?:\/(?:admin|jyotish-studio)(?:\/.*)?)?\/?$/.test(pathname)) {
      req.url = '/card-studio/index.html' + search;
    }
    next();
  });
}

const cardStudioRouteFallback: Plugin = {
  name: 'card-studio-route-fallback',
  configureServer: installStudioRoutes,
  configurePreviewServer: installStudioRoutes,
};

export default defineConfig(() => {
  return {
    plugins: [cardStudioRouteFallback, siteSeoFiles, standaloneCardPages, invitePages, react(), tailwindcss()],
    publicDir: path.resolve(projectRoot, 'card-studio/public'),
    resolve: {
      alias: {
        '@': projectRoot,
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(projectRoot, 'index.html'),
          cardStudio: path.resolve(projectRoot, 'card-studio/index.html'),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
