import { Readable } from 'node:stream';
import { get } from '@vercel/blob';
import { handleUploadPresigned } from '@vercel/blob/client';
import { issueSignedToken } from '@vercel/blob';
import { isSameOriginRequest, methodNotAllowed, sendJson } from '../server/admin.js';

const MEDIA_PREFIX = 'nimantran-invites/';
const extensionKinds = {
  webp: 'image',
  jpg: 'image',
  png: 'image',
  avif: 'image',
  mp3: 'audio',
  m4a: 'audio',
  aac: 'audio',
  wav: 'audio',
  ogg: 'audio',
  webm: 'audio',
};
const allowedContentTypes = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  audio: ['audio/mpeg', 'audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/ogg', 'audio/webm'],
};
const maximumSizes = { image: 5 * 1024 * 1024, audio: 20 * 1024 * 1024 };
const localMedia = new Map();
const uploadAttempts = new Map();
const MEDIA_CODE_PATTERN = /^([a-f0-9]{32})\.(webp|jpg|png|avif|mp3|m4a|aac|wav|ogg|webm)$/i;

function blobStoreId() {
  return process.env.MEDIA_BLOB_STORE_ID || process.env.BLOB_STORE_ID || '';
}

function hasBlobCredentials() {
  return Boolean(
    (blobStoreId() && process.env.VERCEL_OIDC_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN
  );
}

function mediaCode(req) {
  const value = req.query?.code || req.params?.code;
  return typeof value === 'string' ? value : '';
}

function allowUpload(req) {
  const address = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim();
  const now = Date.now();
  const recent = (uploadAttempts.get(address) || []).filter((time) => now - time < 60_000);
  if (recent.length >= 12) return false;
  recent.push(now);
  uploadAttempts.set(address, recent);
  return true;
}

async function readLimitedBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk);
    size += buffer.length;
    if (size > limit) throw new Error('The selected media file is too large.');
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

async function localUpload(req, res, code, kind) {
  if (process.env.NODE_ENV === 'production') return false;
  const contentType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!allowedContentTypes[kind].includes(contentType)) {
    sendJson(res, 415, { error: 'This media format is not supported.' });
    return true;
  }
  try {
    const body = await readLimitedBody(req, maximumSizes[kind]);
    if (!body.length) {
      sendJson(res, 400, { error: 'The selected media file is empty.' });
      return true;
    }
    localMedia.set(code, { body, contentType });
    return sendJson(res, 200, { url: `/api/share-media?code=${encodeURIComponent(code)}` });
  } catch (error) {
    return sendJson(res, 413, { error: error instanceof Error ? error.message : 'Media upload failed.' });
  }
}

async function authorizeUpload(req, res, code, kind, extension) {
  if (!hasBlobCredentials()) {
    return sendJson(res, 503, {
      error: 'Connect Vercel Blob with BLOB_STORE_ID and OIDC, or configure a Blob read-write token.',
    });
  }
  if (!process.env.BLOB_WEBHOOK_PUBLIC_KEY) {
    return sendJson(res, 503, {
      error: 'Vercel Blob upload verification is not configured for this project.',
    });
  }
  if (!isSameOriginRequest(req)) {
    return sendJson(res, 403, { error: 'Upload origin is not allowed.' });
  }
  if (!allowUpload(req)) return sendJson(res, 429, { error: 'Too many media uploads. Please try again shortly.' });

  try {
    const result = await handleUploadPresigned({
      body: req.body,
      request: req,
      getSignedToken: async (pathname, clientPayload) => {
        let payload;
        try { payload = JSON.parse(clientPayload || '{}'); } catch { throw new Error('Invalid upload details.'); }
        const expectedPath = `${MEDIA_PREFIX}${code}`;
        if (
          pathname !== expectedPath ||
          payload.id !== code.slice(0, code.lastIndexOf('.')) ||
          payload.extension !== extension ||
          payload.kind !== kind
        ) {
          throw new Error('Invalid media upload path.');
        }
        const token = await issueSignedToken({
          ...(blobStoreId() ? { storeId: blobStoreId() } : {}),
          pathname,
          operations: ['put'],
          allowedContentTypes: allowedContentTypes[kind],
          maximumSizeInBytes: maximumSizes[kind],
        });
        return {
          token,
          urlOptions: {
            allowedContentTypes: allowedContentTypes[kind],
            maximumSizeInBytes: maximumSizes[kind],
            addRandomSuffix: false,
            allowOverwrite: false,
            tokenPayload: JSON.stringify({ kind }),
          },
        };
      },
    });
    return sendJson(res, 200, result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Media upload authorization failed.';
    const status = /origin|unauthorized/i.test(message) ? 403 : 400;
    return sendJson(res, status, { error: message });
  }
}

async function serveMedia(req, res, code) {
  const match = MEDIA_CODE_PATTERN.exec(code);
  if (!match) return sendJson(res, 404, { error: 'Invitation media not found.' });

  if (process.env.NODE_ENV !== 'production') {
    const local = localMedia.get(code);
    if (!local) return sendJson(res, 404, { error: 'Invitation media not found.' });
    res.statusCode = 200;
    res.setHeader('Content-Type', local.contentType);
    res.setHeader('Content-Length', local.body.length);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=86400, immutable');
    return res.end(local.body);
  }

  if (!hasBlobCredentials()) {
    return sendJson(res, 503, {
      error: 'Connect Vercel Blob with BLOB_STORE_ID and OIDC, or configure a Blob read-write token.',
    });
  }
  try {
    const pathname = `${MEDIA_PREFIX}${code}`;
    const result = await get(pathname, { access: 'public' });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return sendJson(res, 404, { error: 'Invitation media not found.' });
    }
    const extension = match[2].toLowerCase();
    const kind = extensionKinds[extension];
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
  const payloadPath = req.body?.payload?.pathname;
  const codeFromUpload =
    typeof payloadPath === 'string' && payloadPath.startsWith(MEDIA_PREFIX)
      ? payloadPath.slice(MEDIA_PREFIX.length)
      : '';
  const code = req.method === 'POST' ? mediaCode(req) || codeFromUpload : mediaCode(req);
  const match = MEDIA_CODE_PATTERN.exec(code);
  if (!match) return sendJson(res, 404, { error: 'Invitation media not found.' });
  if (req.method === 'GET') return serveMedia(req, res, code);
  if (req.method === 'POST') {
    const extension = match[2].toLowerCase();
    const kind = extensionKinds[extension];
    const localResult = await localUpload(req, res, code, kind);
    if (localResult !== false) return localResult;
    return authorizeUpload(req, res, code, kind, extension);
  }
  return methodNotAllowed(res, ['GET', 'POST']);
}
