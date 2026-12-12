import type { AudioTrack, CardTemplate } from '../types/editor';
import { applyTemplatePresentation } from './templatePresentation';
import { resolveTemplateAssetUrls } from './studioAssetUrls';

export interface SavedTemplateCatalog {
  version: 1;
  revision: number;
  overrides: Record<string, CardTemplate>;
  added: CardTemplate[];
  hiddenIds: string[];
  removedArtworkIds: Record<string, Record<string, string[]>>;
  customAudioTracks: AudioTrack[];
}

export const EMPTY_SAVED_CATALOG: SavedTemplateCatalog = {
  version: 1,
  revision: 0,
  overrides: {},
  added: [],
  hiddenIds: [],
  removedArtworkIds: {},
  customAudioTracks: [],
};

const SLIDES_ONLY_TEMPLATE_IDS = new Set([
  'sage-green-birthday-invitation',
  'burgundy-gold-ganesha-story',
  'elegant-navy-ganesha-story',
  'opulent-maroon-ganesha-story',
  'ornate-gold-ganesha-story',
]);

export function removeOpeningCoverVideos(templates: CardTemplate[]): CardTemplate[] {
  return templates.map((template) => {
    if (!SLIDES_ONLY_TEMPLATE_IDS.has(template.id)) return template;

    const firstPage = template.pages[0];
    const hasOpeningVideo = firstPage?.elements.some(
      (element) => element.type === 'video' && Boolean(element.mediaSrc),
    );
    if (!hasOpeningVideo) return template;

    const pages = template.pages.filter((_, index) => index !== 0).map((page, index) => ({
      ...page,
      title: page.title.replace(/^\s*\d+/, String(index + 1).padStart(2, '0')),
    }));
    return { ...template, pages };
  });
}

function pageHasVisibleContent(page: CardTemplate['pages'][number] | undefined): boolean {
  return Boolean(
    page &&
    Array.isArray(page.elements) &&
    page.elements.some((element) => !element.hidden && (element.opacity ?? 1) > 0),
  );
}

function restoreMissingTemplatePages(base: CardTemplate, override: CardTemplate): CardTemplate {
  const savedPages = Array.isArray(override.pages) ? override.pages : [];
  const basePagesById = new Map(base.pages.map((page) => [page.id, page]));
  const restoredPages = savedPages.flatMap((savedPage, index) => {
    const basePage = basePagesById.get(savedPage?.id) || base.pages[index];
    const page = pageHasVisibleContent(savedPage) ? savedPage : basePage;
    return page ? [page] : [];
  });
  const restoredIds = new Set(restoredPages.map((page) => page.id));
  for (const basePage of base.pages) {
    if (!restoredIds.has(basePage.id)) restoredPages.push(basePage);
  }

  return {
    ...override,
    pages: restoredPages.length > 0 ? restoredPages : base.pages,
  };
}

function restoreMissingTemplateArtwork(
  base: CardTemplate,
  override: CardTemplate,
  removedArtworkIds: Record<string, string[]> = {},
): CardTemplate {
  const basePagesById = new Map(base.pages.map((page) => [page.id, page]));
  const pages = override.pages.map((page, index) => {
    const basePage = basePagesById.get(page.id) || base.pages[index];
    if (!basePage) return page;

    const elements = page.elements.map((element) => {
      if (element.type === 'image' && element.src) {
        const repairedSrc = canonicalizeLegacyFirstPartyArtworkPath(element.src);
        return repairedSrc === element.src ? element : { ...element, src: repairedSrc };
      }
      if (element.type === 'frame' && element.imageSrc) {
        const repairedSrc = canonicalizeLegacyFirstPartyArtworkPath(element.imageSrc);
        return repairedSrc === element.imageSrc ? element : { ...element, imageSrc: repairedSrc };
      }
      return element;
    });
    const baseArtwork = basePage.elements.filter((element) => element.type === 'image');
    if (baseArtwork.length === 0) return { ...page, elements };

    for (const artwork of baseArtwork) {
      if (removedArtworkIds[page.id]?.includes(artwork.id)) continue;
      const existingIndex = elements.findIndex((element) => element.id === artwork.id);
      if (existingIndex < 0) {
        // Older saved catalog entries sometimes retained the page text but lost
        // the image layers. Restore those layers from the bundled template.
        elements.push(artwork);
      } else {
        const existing = elements[existingIndex];
        if (existing.type === 'image' && (
          !existing.src?.trim() || isLegacyFirstPartyArtworkPath(existing.src)
        )) {
          // Some previously saved catalog entries point to old public paths
          // such as /wedding/... or /images/... which are no longer deployed.
          // The bundled template is the canonical source for these layers.
          elements[existingIndex] = { ...existing, src: artwork.src, alt: artwork.alt };
        }
      }
    }
    return { ...page, elements };
  });

  return { ...override, pages };
}

function isLegacyFirstPartyArtworkPath(src: string): boolean {
  const path = src.trim().replace(/^https?:\/\/(?:www\.)?invitationcards\.site/i, '');
  return /^\/(?:wedding|templates|images)\//i.test(path);
}

function canonicalizeLegacyFirstPartyArtworkPath(src: string): string {
  const path = src.trim().replace(/^https?:\/\/(?:www\.)?invitationcards\.site/i, '');
  if (path.startsWith('/images/')) return `/card-studio-assets${path}`;
  if (path.startsWith('/templates/')) return `/card-studio-assets${path}`;
  if (path.startsWith('/wedding/')) return `/card-studio-assets${path}`;
  return src;
}

export function mergeTemplateCatalog(base: CardTemplate[], saved: Partial<SavedTemplateCatalog> | null | undefined): CardTemplate[] {
  if (!saved) return base;
  const hidden = new Set(saved.hiddenIds || []);
  const overrides = saved.overrides || {};
  const baseIds = new Set(base.map((template) => template.id));
  const mergedBase = base
    .filter((template) => !hidden.has(template.id))
    .map((template) => {
      const override = overrides[template.id];
      if (!override) return template;
      const completeOverride = restoreMissingTemplateArtwork(
        template,
        restoreMissingTemplatePages(template, override),
        saved.removedArtworkIds?.[template.id],
      );
      if (template.id !== 'sage-green-birthday-invitation') return completeOverride;

      // Older saved catalogs can still contain the pre-public-folder artwork URLs.
      // Keep user text edits, while restoring any missing Sage Green page artwork.
      const savedBirthdayPhoto = completeOverride.pages
        .flatMap((page) => page.elements)
        .find((element) => element.id === 'sage-green-birthday-photo' && element.type === 'image');
      return {
        ...completeOverride,
        pages: completeOverride.pages.map((page, index) => {
          const basePage = template.pages.find((candidate) => candidate.id === page.id) || template.pages[index];
          if (!basePage) return page;
          const baseArtwork = basePage.elements.filter((element) =>
            element.type === 'image' && element.id.startsWith('sage-birthday-'),
          );
          const basePhoto = basePage.elements.find((element) => element.id === 'sage-green-birthday-photo');
          const baseQr = basePage.elements.find((element) => element.id === 'sage-green-birthday-location-qr');
          const baseQrLabel = basePage.elements.find((element) => element.id === 'sage-birthday-location-qr-label');
          const elements = page.elements.filter((element) =>
            element.id !== 'sage-green-birthday-barcode' &&
            !(page.id === 'sage-birthday-thank-you' && element.id === 'sage-green-birthday-photo'),
          ).map((element) => {
            if (element.type === 'text') {
              const canonicalText = basePage.elements.find((candidate) => candidate.type === 'text' && candidate.id === element.id);
              if (canonicalText?.type === 'text') return { ...element, ...canonicalText };
            }
            if (element.type === 'image' && element.id === basePhoto?.id && page.id === 'sage-birthday-invitation' && basePhoto.type === 'image') {
              return { ...element, ...basePhoto, src: element.src };
            }
            if (element.type === 'qr' && element.id === baseQr?.id && page.id === 'sage-birthday-thank-you' && baseQr.type === 'qr') {
              return { ...element, ...baseQr };
            }
            if (element.type === 'image' && element.id.startsWith('sage-birthday-')) {
              const canonicalArtwork = baseArtwork.find((artwork) => artwork.id === element.id);
              return canonicalArtwork?.type === 'image'
                ? { ...element, src: canonicalArtwork.src, alt: canonicalArtwork.alt }
                : element;
            }
            return element;
          });
          for (const artwork of baseArtwork) {
            if (!elements.some((element) => element.id === artwork.id)) elements.push(artwork);
          }
          if (page.id === 'sage-birthday-invitation' && basePhoto?.type === 'image' && !elements.some((element) => element.id === basePhoto.id)) {
            const personalizedPhoto = savedBirthdayPhoto?.type === 'image'
              ? { ...basePhoto, src: savedBirthdayPhoto.src }
              : basePhoto;
            elements.push(personalizedPhoto);
          }
          if (page.id === 'sage-birthday-thank-you' && baseQr && !elements.some((element) => element.id === baseQr.id)) {
            elements.push(baseQr);
          }
          if (page.id === 'sage-birthday-thank-you' && baseQrLabel && !elements.some((element) => element.id === baseQrLabel.id)) {
            elements.push(baseQrLabel);
          }
          return { ...page, elements };
        }),
      };
    });
  const added = (saved.added || []).filter((template) =>
    !hidden.has(template.id) &&
    !baseIds.has(template.id) &&
    Array.isArray(template.pages) &&
    template.pages.length > 0 &&
    template.pages.some(pageHasVisibleContent),
  );
  return [...mergedBase, ...added]
    .map(resolveTemplateAssetUrls)
    .map(applyTemplatePresentation);
}

export function buildSavedCatalog(
  base: CardTemplate[],
  effective: CardTemplate[],
  previous: SavedTemplateCatalog,
): Omit<SavedTemplateCatalog, 'revision'> & { revision?: number } {
  const baseMap = new Map(base.map((template) => [template.id, template]));
  const effectiveMap = new Map(effective.map((template) => [template.id, template]));
  const overrides: Record<string, CardTemplate> = {};
  const added: CardTemplate[] = [];
  for (const template of effective) {
    const original = baseMap.get(template.id);
    if (!original) added.push(template);
    else if (JSON.stringify(original) !== JSON.stringify(template)) overrides[template.id] = template;
  }
  const visibleIds = new Set(effective.map((template) => template.id));
  const removedArtworkIds: Record<string, Record<string, string[]>> = {};
  for (const original of base) {
    const current = effectiveMap.get(original.id);
    if (!current) continue;
    const removedByPage: Record<string, string[]> = {};
    for (const originalPage of original.pages) {
      const currentPage = current.pages.find((page) => page.id === originalPage.id);
      if (!currentPage) continue;
      const removed = originalPage.elements
        .filter((element) => element.type === 'image')
        .filter((artwork) => !currentPage.elements.some((element) => element.id === artwork.id && element.type === 'image'))
        .map((artwork) => artwork.id);
      if (removed.length > 0) removedByPage[originalPage.id] = removed;
    }
    if (Object.keys(removedByPage).length > 0) removedArtworkIds[original.id] = removedByPage;
  }
  const hiddenIds = [...new Set([
    ...(previous.hiddenIds || []),
    ...base.filter((template) => !visibleIds.has(template.id)).map((template) => template.id),
  ])].filter((id) => !visibleIds.has(id));
  return {
    version: 1,
    overrides,
    added,
    hiddenIds,
    removedArtworkIds,
    customAudioTracks: previous.customAudioTracks || [],
  };
}

