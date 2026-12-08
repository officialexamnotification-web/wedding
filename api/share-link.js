import { get } from '@vercel/blob';
import { methodNotAllowed, sendJson } from '../server/admin.js';

const SHARE_KEY_PREFIX = 'nimantran/share-links/';
const CODE_PATTERN = /^[A-Za-z0-9_-]{12}$/;

// Keep GET redirects for previously issued links. New links are direct URLs
// and are never written to Blob by this endpoint.

function validInviteUrl(value) {
  if (typeof value !== 'string' || value.length > 16000) return false;
  try {
    const url = new URL(value);
    if (
      url.protocol !== 'https:' ||
      !['nimantrancards.in', 'www.invitationcards.site'].includes(url.hostname) ||
      url.port || url.username || url.password || url.hash ||
      !/^\/invites\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/i.test(url.pathname) ||
      url.searchParams.get('view') !== 'card'
    ) return false;
    const allowed = new Set(['d', 'side', 'guest', 'events', 'view']);
    for (const key of url.searchParams.keys()) if (!allowed.has(key)) return false;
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
    return sendJson(res, 410, { error: 'New short links are disabled. Share the personalized invite URL directly.' });
  }
  return methodNotAllowed(res, ['GET']);
}
