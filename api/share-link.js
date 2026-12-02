import { randomBytes } from 'node:crypto';
import { get, put } from '@vercel/blob';
import { isSameOriginRequest, methodNotAllowed, sendJson } from '../server/admin.js';

const SITE_ORIGIN = 'https://www.invitationcards.site';
const SHARE_KEY_PREFIX = 'nimantran/share-links/';
const localLinks = new Map();
const createAttempts = new Map();
const CODE_PATTERN = /^[A-Za-z0-9_-]{12}$/;

function validInviteUrl(value) {
  if (typeof value !== 'string' || value.length > 16000) return false;
  try {
    const url = new URL(value);
    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'www.invitationcards.site' ||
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

function requestOrigin(req) {
  if (process.env.NODE_ENV === 'production') return SITE_ORIGIN;
  const host = String(req.headers.host || 'localhost:3000').split(',')[0].trim();
  const forwardedProtocol = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const protocol = forwardedProtocol || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
  return `${protocol}://${host}`;
}

async function readText(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}

function allowCreate(req) {
  const address = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (createAttempts.get(address) || []).filter((timestamp) => now - timestamp < 60_000);
  if (recent.length >= 30) return false;
  recent.push(now);
  createAttempts.set(address, recent);
  return true;
}

async function createLink(req, res) {
  if (!isSameOriginRequest(req)) return sendJson(res, 403, { error: 'Request origin is not allowed.' });
  if (!allowCreate(req)) return sendJson(res, 429, { error: 'Too many links created. Please try again shortly.' });
  const inviteUrl = req.body?.url;
  if (!validInviteUrl(inviteUrl)) return sendJson(res, 400, { error: 'Invalid personalized invite link.' });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const code = randomBytes(9).toString('base64url');
    const record = JSON.stringify({ url: inviteUrl, createdAt: Date.now() });
    if (process.env.NODE_ENV !== 'production') {
      localLinks.set(code, record);
      return sendJson(res, 200, { url: `${requestOrigin(req)}/i/${code}` });
    }
    try {
      await put(`${SHARE_KEY_PREFIX}${code}.json`, record, {
        access: 'private',
        contentType: 'application/json; charset=utf-8',
        addRandomSuffix: false,
        allowOverwrite: false,
      });
      return sendJson(res, 200, { url: `${SITE_ORIGIN}/i/${code}` });
    } catch (error) {
      if (error?.name !== 'BlobPreconditionFailedError') {
        return sendJson(res, 503, { error: 'Short links are temporarily unavailable.' });
      }
    }
  }
  return sendJson(res, 503, { error: 'Could not create a short invite link.' });
}

async function redirectLink(req, res) {
  const code = requestCode(req);
  if (!CODE_PATTERN.test(code)) return sendJson(res, 404, { error: 'Invite link not found.' });
  try {
    let record;
    if (process.env.NODE_ENV !== 'production') {
      record = localLinks.get(code);
    } else {
      const result = await get(`${SHARE_KEY_PREFIX}${code}.json`, { access: 'private', useCache: false });
      if (result?.statusCode === 200 && result.stream) record = await readText(result.stream);
    }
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
  if (req.method === 'POST') return createLink(req, res);
  if (req.method === 'GET') return redirectLink(req, res);
  return methodNotAllowed(res, ['GET', 'POST']);
}
