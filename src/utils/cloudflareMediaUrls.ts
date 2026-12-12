const CLOUDFLARE_MEDIA_ORIGIN = 'https://wedding-media-3ks.pages.dev';

const MEDIA_FILE_PATTERN = /\.(?:mp4|webm|mov|mp3|wav|m4a|ogg|png|jpe?g|webp|gif)(?:[?#].*)?$/i;

/** Send uploaded site media directly to Cloudflare while leaving routes and code assets alone. */
export function resolveCloudflareMediaUrl(value: string): string {
  if (/^https?:\/\//i.test(value) || !MEDIA_FILE_PATTERN.test(value)) return value;
  if (!/^\/(?:assets|cards|card-studio-assets)\//.test(value)) return value;
  return `${CLOUDFLARE_MEDIA_ORIGIN}${value}`;
}

export function resolveCloudflareMediaTree<T>(value: T): T {
  if (typeof value === 'string') return resolveCloudflareMediaUrl(value) as T;
  if (Array.isArray(value)) return value.map(resolveCloudflareMediaTree) as T;
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, resolveCloudflareMediaTree(child)]),
  ) as T;
}
