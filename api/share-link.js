import { randomBytes } from 'node:crypto';
import { get, put } from '@vercel/blob';
import { methodNotAllowed, sendJson } from '../server/admin.js';

const SHARE_KEY_PREFIX = 'nimantran/share-links/';
const CODE_PATTERN = /^[A-Za-z0-9_-]{12}$/;

const coverSizes = {
  '/express-ride.jpg': [390, 526],
  '/assets/sagarika-drive.jpg': [768, 1376],
  '/assets/swarna-jaipur.jpg': [900, 1600],
  '/assets/palki-leaves.jpg': [768, 1376],
  '/assets/swarna-parinay.jpg': [900,1260],
  '/assets/covers/alpana-utsav-cover-poster.jpg': [720, 1280],
  '/assets/covers/amrit-anand-cover-poster.jpg': [720, 1280],
  '/assets/covers/bandhani-saanjh-cover-poster.jpg': [720, 1280],
  '/assets/covers/braj-madhurima-cover-poster.jpg': [720, 1280],
  '/assets/covers/burgundy-gold-cover-poster.jpg': [720, 1280],
  '/assets/covers/chiraag-mandap-cover-poster.jpg': [720, 1280],
  '/assets/covers/devasthan-kovil-cover-poster.jpg': [720, 1280],
  '/assets/covers/elegant-navy-ganesha-cover-poster.jpg': [720, 1280],
  '/assets/covers/ghat-deepmala-cover-poster.jpg': [720, 1280],
  '/assets/covers/gokul-matki-cover-poster.jpg': [720, 1280],
  '/assets/covers/gulabi-garh-cover-poster.jpg': [720, 1280],
  '/assets/covers/kalash-pravesh-cover-poster.jpg': [720, 1280],
  '/assets/covers/kanchi-kalyanam-cover-poster.jpg': [720, 1280],
  '/assets/covers/khushiyan-potli-cover-poster.jpg': [720, 1280],
  '/assets/covers/kumkum-kanya-cover-poster.jpg': [720, 1280],
  '/assets/covers/murlidhar-leela-cover-poster.jpg': [720, 1280],
  '/assets/covers/nandini-jhula-cover-poster.jpg': [720, 1280],
  '/assets/covers/neelam-meenakari-gate-cover.jpg': [1080, 1920],
  '/assets/covers/noor-e-charbagh-cover-poster.jpg': [720, 1280],
  '/assets/covers/opulent-maroon-ganesha-cover-poster.jpg': [720, 1280],
  '/assets/covers/ornate-gold-ganesha-cover-poster.jpg': [720, 1280],
  '/assets/covers/pushp-vasant-cover-poster.jpg': [720, 1280],
  '/assets/covers/rajwada-aagman-cover-poster.jpg': [720, 1280],
  '/assets/covers/ram-janaki-swayamvar-gate-cover.jpg': [1080, 1920],
  '/assets/covers/sage-green-birthday-cover-poster.jpg': [1080, 1920],
  '/assets/covers/shahi-mohar-cover-poster.jpg': [720, 1280],
  '/assets/covers/shama-mahotsav-cover-poster.jpg': [720, 1280],
  '/assets/covers/suryavanshi-tilak-cover-poster.jpg': [720, 1280],
  '/assets/hero_bell_arch.jpg': [768, 1376],
  '/assets/images/genda_curtain_closed_1794743950096.jpg': [768, 1376],
  '/assets/images/kohinoor_seal_closed_1794831319288.jpg': [768, 1376],
  '/assets/images/paithani_antarpat_cover_1794751701706.jpg': [768, 1376],
  '/assets/images/sheesh_mahal_unlit_1795031594306.jpg': [768, 1376],
  '/cards/kaagaz-paper-walk/assets/cover_welcome_couple.jpg': [768, 1536],
  '/cards/shubho-drishti/assets/cover-plum-saree.jpg': [768, 1376],
  '/cards/tides-of-love-goa/assets/img_beach_tile_2.webp': [720, 1167],
  '/cards/vrindavan-mandir-walk-in/assets/img_card_exterior.webp': [720, 1280],
};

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
    res.setHeader('Vary', 'User-Agent');
    if (parsed.title && /WhatsApp|facebookexternalhit|Facebot|meta-externalagent|meta-externalfetcher|facebookcatalog|TelegramBot|Twitterbot/i.test(req.headers['user-agent'] || '')) {
      const size = coverSizes[new URL(parsed.image).pathname];
      const dimensions = size
        ? '<meta property="og:image:width" content="' + size[0] + '"><meta property="og:image:height" content="' + size[1] + '">'
        : '';
      const mime = parsed.image.endsWith('.webp') ? 'image/webp' : parsed.image.endsWith('.png') ? 'image/png' : 'image/jpeg';
      const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end('<!doctype html><html><head><title>' + escape(parsed.title) + '</title>' +
        '<meta property="og:title" content="' + escape(parsed.title) + '">' +
        '<meta property="og:type" content="website"><meta property="og:description" content="Open your invitation">' +
        '<meta property="og:url" content="https://nimantrancards.in/i/' + code + '">' +
        '<meta property="og:image" content="' + escape(parsed.image) + '">' +
        dimensions + '<meta property="og:image:secure_url" content="' + escape(parsed.image) + '">' +
        '<meta property="og:image:type" content="' + mime + '">' +
        '<meta property="og:image:alt" content="' + escape(parsed.title) + '">' +
        '<meta name="twitter:card" content="summary_large_image">' +
        '<meta name="twitter:image" content="' + escape(parsed.image) + '"></head><body>Open your invitation</body></html>');
    }
    res.statusCode = 302;
    res.setHeader('Location', parsed.url);
    return res.end();
  } catch {
    return sendJson(res, 503, { error: 'Invite link is temporarily unavailable.' });
  }
}

export default async function handler(req, res) {
  if (req.method === 'GET' || req.method === 'HEAD') return redirectLink(req, res);
  if (req.method === 'POST') {
    const { url, title, image } = req.body || {};
    if (req.headers.origin !== 'https://nimantrancards.in' || !validInviteUrl(url) ||
        typeof title !== 'string' || !title.trim() || typeof image !== 'string' ||
        !/^https:\/\/(?:[a-z0-9-]+\.)?wedding-media-3ks\.pages\.dev\/[^?#]+\.(?:png|jpe?g|webp)(?:\?v=\d+)?$/i.test(image)) {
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
  return methodNotAllowed(res, ['GET', 'HEAD', 'POST']);
}
