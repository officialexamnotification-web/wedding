import { BlobPreconditionFailedError, get, head, put } from '@vercel/blob';

const CATALOG_PATH = 'nimantran/admin/catalog-v1.json';
const emptyCatalog = () => ({ version: 1, revision: 0, overrides: {}, added: [], hiddenIds: [], removedArtworkIds: {}, customAudioTracks: [] });
const useLocalMemoryCatalog = process.env.NODE_ENV !== 'production' && process.env.LOCAL_ADMIN_CATALOG === 'memory';
let localMemoryCatalog = emptyCatalog();

function validRemovedArtworkIds(value) {
  return Boolean(
    value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length <= 1000 &&
    Object.entries(value).every(([templateId, pages]) =>
      Boolean(templateId) && pages && typeof pages === 'object' && !Array.isArray(pages) &&
      Object.keys(pages).length <= 1000 &&
      Object.values(pages).every((ids) =>
        Array.isArray(ids) && ids.length <= 1000 &&
        ids.every((id) => typeof id === 'string' && id.length > 0 && id.length <= 256),
      ),
    ),
  );
}

async function readText(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}

export async function readCatalog() {
  if (useLocalMemoryCatalog) {
    return { catalog: structuredClone(localMemoryCatalog), etag: `local-${localMemoryCatalog.revision}` };
  }
  // Admin writes use the returned ETag as an optimistic concurrency guard.
  // Reading through the Blob CDN cache can pair old JSON/revision data with an
  // ETag that no longer matches the origin, making every save look conflicted.
  // Always read the catalog from origin so revision checks and ifMatch agree.
  const result = await get(CATALOG_PATH, { access: 'private', useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return { catalog: emptyCatalog(), etag: null };
  }
  try {
    const parsed = JSON.parse(await readText(result.stream));
    // `get()` supplies the catalog body; `head()` supplies the authoritative
    // storage metadata ETag used by `put({ ifMatch })`.
    const metadata = await head(CATALOG_PATH, { access: 'private' });
    return {
      catalog: {
        version: 1,
        revision: Number.isInteger(parsed.revision) ? parsed.revision : 0,
        overrides: parsed.overrides && typeof parsed.overrides === 'object' && !Array.isArray(parsed.overrides) ? parsed.overrides : {},
        added: Array.isArray(parsed.added) ? parsed.added : [],
        hiddenIds: Array.isArray(parsed.hiddenIds) ? parsed.hiddenIds : [],
        removedArtworkIds: validRemovedArtworkIds(parsed.removedArtworkIds) ? parsed.removedArtworkIds : {},
        customAudioTracks: Array.isArray(parsed.customAudioTracks) ? parsed.customAudioTracks : [],
      },
      etag: metadata.etag,
    };
  } catch {
    throw new Error('The stored catalog could not be read.');
  }
}

export function validCatalog(value) {
  return Boolean(
    value && typeof value === 'object' &&
    value.overrides && typeof value.overrides === 'object' && !Array.isArray(value.overrides) &&
    Array.isArray(value.added) && Array.isArray(value.hiddenIds) && Array.isArray(value.customAudioTracks) &&
    (value.removedArtworkIds === undefined || validRemovedArtworkIds(value.removedArtworkIds)) &&
    value.added.length <= 1000 && Object.keys(value.overrides).length <= 1000 &&
    value.hiddenIds.length <= 1000 && value.customAudioTracks.length <= 500
  );
}

export async function writeCatalog(next, expectedRevision) {
  const current = await readCatalog();
  if (current.catalog.revision !== expectedRevision) {
    return { conflict: true, catalog: current.catalog };
  }
  const saved = {
    version: 1,
    revision: current.catalog.revision + 1,
    overrides: next.overrides,
    added: next.added,
    hiddenIds: next.hiddenIds,
    removedArtworkIds: next.removedArtworkIds || {},
    customAudioTracks: next.customAudioTracks,
  };
  if (useLocalMemoryCatalog) {
    localMemoryCatalog = saved;
    return { conflict: false, catalog: structuredClone(saved) };
  }
  try {
    await put(CATALOG_PATH, JSON.stringify(saved), {
      access: 'private',
      contentType: 'application/json; charset=utf-8',
      addRandomSuffix: false,
      allowOverwrite: true,
      ...(current.etag ? { ifMatch: current.etag } : {}),
    });
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError) {
      const latest = await readCatalog();
      return { conflict: true, catalog: latest.catalog };
    }
    throw error;
  }
  return { conflict: false, catalog: saved };
}

