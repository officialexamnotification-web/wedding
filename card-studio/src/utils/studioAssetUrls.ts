import type { CardTemplate } from '../types/editor';
import { resolveCloudflareMediaUrl } from '../../../src/utils/cloudflareMediaUrls';

const CARD_STUDIO_ASSET_PREFIX = '/card-studio-assets/';
const UNUPLOADED_ELEMENT_ASSETS_PREFIX = `${CARD_STUDIO_ASSET_PREFIX}assets/elements/`;

/**
 * Card Studio artwork is hosted on Cloudflare Pages. Keep the original paths
 * for the editor's SVG library, which is bundled/managed separately, and send
 * the actual template media directly to Cloudflare instead of Vercel.
 */
export function resolveStudioAssetUrl(value: string): string {
  if (
    !value.startsWith(CARD_STUDIO_ASSET_PREFIX) ||
    value.startsWith(UNUPLOADED_ELEMENT_ASSETS_PREFIX)
  ) {
    return value;
  }

  return resolveCloudflareMediaUrl(value);
}

function mapAssetUrls(value: unknown): unknown {
  if (typeof value === 'string') return resolveStudioAssetUrl(value);
  if (Array.isArray(value)) return value.map(mapAssetUrls);
  if (!value || typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, mapAssetUrls(child)]),
  );
}

/** Normalize media paths throughout template pages, frames and audio clips. */
export function resolveTemplateAssetUrls(template: CardTemplate): CardTemplate {
  return mapAssetUrls(template) as CardTemplate;
}
