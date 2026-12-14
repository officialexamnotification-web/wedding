import { randomBytes } from 'node:crypto';
import { get, put } from '@vercel/blob';
import { methodNotAllowed, sendJson } from '../server/admin.js';

const SHARE_KEY_PREFIX = 'nimantran/share-links/';
const CODE_PATTERN = /^[A-Za-z0-9_-]{12}$/;

function validInviteUrl(value) {
  if (typeof value !== 'string' || value.length > 64000) return false;
  try {
    const url = new URL(value);
    if (
      url.protocol !== 'https:' ||
      !['nimantrancards.in', 'www.invitationcards.site'].includes(url.hostname) ||
      url.port || url.username || url.password ||
      !/^\/invites\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/i.test(url.pathname) ||
      url.searchParams.get('view') !== 'card'
    ) return false;
    const allowed = new Set(['z', 'd', 'side', 'guest', 'events', 'view']);
    for (const key of url.searchParams.keys()) if (!allowed.has(key)) return false;
    for (const key of new URLSearchParams(url.hash.slice(1)).keys()) if (!allowed.has(key)) return false;
    return true;
  } catch {
    return false;
  }
}

function requestCode(req) {
  const value = req.params?.code || req.query?.code;
  return typeof value === 'string' ? value : '';
}

async function readText(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}

async function redirectLink(req, res) {
  const code = requestCode(req);
  if (!CODE_PATTERN.test(code)) return sendJson(res, 404, { error: 'Invite link not found.' });
  try {
    const result = await get(`${SHARE_KEY_PREFIX}${code}.json`, { access: 'private', useCache: false });
    const record = result?.statusCode === 200 && result.stream ? await readText(result.stream) : '';
    if (!record) return sendJson(res, 404, { error: 'Invite link not found.' });
    const parsed = JSON.parse(record);
    if (!validInviteUrl(parsed.url)) return sendJson(res, 404, { error: 'Invite link not found.' });
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    if (parsed.title && /WhatsApp|facebookexternalhit|Facebot|meta-externalagent|TelegramBot|Twitterbot/i.test(req.headers['user-agent'] || '')) {
      const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end('<!doctype html><html><head><title>' + escape(parsed.title) + '</title>' +
        '<meta property="og:title" content="' + escape(parsed.title) + '">' +
        '<meta property="og:type" content="website"><meta property="og:description" content="Open your invitation">' +
        '<meta property="og:url" content="https://nimantrancards.in/i/' + code + '">' +
        '<meta property="og:image" content="' + escape(parsed.image) + '"></head><body>Open your invitation</body></html>');
    }
    res.statusCode = 302;
    res.setHeader('Location', parsed.url);
    return res.end();
  } catch {
    return sendJson(res, 503, { error: 'Invite link is temporarily unavailable.' });
  }
}

export default async function handler(req, res) {
  if (req.method === 'GET') return redirectLink(req, res);
  if (req.method === 'POST') {
    const { url, title, image } = req.body || {};
    if (req.headers.origin !== 'https://nimantrancards.in' || !validInviteUrl(url) ||
        typeof title !== 'string' || !title.trim() || typeof image !== 'string' ||
        !/^https:\/\/(?:[a-z0-9-]+\.)?wedding-media-3ks\.pages\.dev\/[^?#]+\.(?:png|jpe?g|webp)$/i.test(image)) {
      return sendJson(res, 400, { error: 'Invalid invitation.' });
    }
    const code = randomBytes(9).toString('base64url');
    try {
      await put(SHARE_KEY_PREFIX + code + '.json', JSON.stringify({ url, title: title.slice(0,150), image }), {
        access: 'private', addRandomSuffix: false, contentType: 'application/json',
      });
      return sendJson(res, 201, { code });
    } catch {
      return sendJson(res, 503, { error: 'Short link storage unavailable.' });
    }
  }
  return methodNotAllowed(res, ['GET', 'POST']);
}
