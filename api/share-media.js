import { Readable } from 'node:stream';
import { get } from '@vercel/blob';
import { methodNotAllowed, sendJson } from '../server/admin.js';

const MEDIA_PREFIX = 'nimantran-invites/';
const extensionKinds = {
  webp: 'image', jpg: 'image', png: 'image', avif: 'image',
  mp3: 'audio', m4a: 'audio', aac: 'audio', wav: 'audio', ogg: 'audio', webm: 'audio',
};
const allowedContentTypes = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  audio: ['audio/mpeg', 'audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/ogg', 'audio/webm'],
};
const MEDIA_CODE_PATTERN = /^([a-f0-9]{32})\.(webp|jpg|png|avif|mp3|m4a|aac|wav|ogg|webm)$/i;

// GET remains available for old invite media. POST is disabled so new invite
// photos and audio are not written to Blob.

function blobStoreId() {
  return process.env.MEDIA_BLOB_STORE_ID || process.env.BLOB_STORE_ID || '';
}

function hasBlobCredentials() {
  return Boolean(
    (blobStoreId() && process.env.VERCEL_OIDC_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN
  );
}

async function serveLegacyMedia(res, code, match) {
  if (!hasBlobCredentials()) {
    return sendJson(res, 503, { error: 'Invitation media is temporarily unavailable.' });
  }
  try {
    const result = await get(`${MEDIA_PREFIX}${code}`, { access: 'public' });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return sendJson(res, 404, { error: 'Invitation media not found.' });
    }
    const kind = extensionKinds[match[2].toLowerCase()];
    if (!allowedContentTypes[kind].includes(result.blob.contentType)) {
      return sendJson(res, 404, { error: 'Invitation media not found.' });
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', result.blob.contentType);
    res.setHeader('Content-Length', result.blob.size);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=86400, immutable');
    return Readable.fromWeb(result.stream).pipe(res);
  } catch {
    return sendJson(res, 503, { error: 'Invitation media is temporarily unavailable.' });
  }
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    return sendJson(res, 410, { error: 'New invite media uploads are disabled. Device uploads stay on this device.' });
  }
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const code = req.query?.code || req.params?.code;
  const normalizedCode = typeof code === 'string' ? code : '';
  const match = MEDIA_CODE_PATTERN.exec(normalizedCode);
  if (!match) return sendJson(res, 404, { error: 'Invitation media not found.' });
  return serveLegacyMedia(res, normalizedCode, match);
}
