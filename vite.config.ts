import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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

function escapeHtmlAttribute(value: string) {
  return value.replace(/[&"<>]/g, (character) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' })[character]!);
}

function replaceMeta(html: string, attribute: 'name' | 'property', key: string, content: string) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${escapedKey}["'][^>]*>`, 'i');
  const replacement = `<meta ${attribute}="${key}" content="${escapeHtmlAttribute(content)}" />`;
  return html.replace(pattern, replacement);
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
  generateBundle(_options, bundle) {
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
  closeBundle() {
    const distDir = path.resolve(projectRoot, 'dist');
    const appHtml = readFileSync(path.join(distDir, 'index.html'), 'utf8');
    STUDIO_THEMES.forEach((theme) => {
      const slug = theme.slug.replace(/^\/+|\/+$/g, '');
      const canonical = `${siteOrigin}/${slug}`;
      const occasion = theme.celebrationType === 'wedding' ? 'Wedding' : 'Celebration';
      const title = `${theme.name} ${occasion} Invitation | NIMANTRAN`;
      const description = `Customize ${theme.name}: add your names, event schedule and venue, then share your Indian digital ${occasion.toLowerCase()} invitation.`;
      const image = new URL(theme.coverPosterUrl || theme.image, siteOrigin).href;
      let html = appHtml.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtmlAttribute(title)}</title>`);
      html = html.replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${canonical}" />`);
      html = replaceMeta(html, 'name', 'description', description);
      html = replaceMeta(html, 'property', 'og:title', title);
      html = replaceMeta(html, 'property', 'og:description', description);
      html = replaceMeta(html, 'property', 'og:url', canonical);
      html = replaceMeta(html, 'property', 'og:image', image);
      html = replaceMeta(html, 'name', 'twitter:title', title);
      html = replaceMeta(html, 'name', 'twitter:description', description);
      html = replaceMeta(html, 'name', 'twitter:image', image);
      const outputPath = path.join(distDir, slug, 'index.html');
      mkdirSync(path.dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, html);
    });
  },
};

const standaloneCardPages: Plugin = {
  name: 'standalone-card-pages',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const pathname = new URL(req.url || '/', 'http://localhost').pathname;
      const match = pathname.match(/^\/cards\/(vrindavan-mandir-walk-in|tides-of-love-goa|shubho-drishti|kaagaz-paper-walk)(?:\/index\.html|\/)?$/);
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

const cardStudioRouteFallback: Plugin = {
  name: 'card-studio-route-fallback',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const requestUrl = req.url || '';
      const [pathname, query] = requestUrl.split('?');
      if (/^\/card-studio\/?$/.test(pathname)) {
        req.url = `/card-studio/index.html${query ? `?${query}` : ''}`;
      }
      if (/^\/card-studio\/(?:admin|jyotish-studio)(?:\/.*)?\/?$/.test(pathname)) {
        req.url = `/card-studio/index.html${query ? `?${query}` : ''}`;
      }
      next();
    });
  },
};

export default defineConfig(() => {
  return {
    plugins: [cardStudioRouteFallback, siteSeoFiles, standaloneCardPages, react(), tailwindcss()],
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
