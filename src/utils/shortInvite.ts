import type { CardCustomization } from '../data/cardCustomization';
import type { InviteTheme } from '../data/studioData';
import { resolveCloudflareMediaUrl } from './cloudflareMediaUrls';

const links = new Map<string, Promise<string>>();

export function shortInvite(url: string, theme: InviteTheme, custom: CardCustomization) {
  if (import.meta.env.DEV) return Promise.resolve(url);
  const params = new URLSearchParams(new URL(url).hash.slice(1));
  const names = [custom.primaryName, custom.partnerName];
  if (params.get('side') === 'bride') names.reverse();
  const title = theme.celebrationType === 'birthday'
    ? custom.primaryName + ' · Birthday Invitation'
    : names.filter(Boolean).join(' & ') || theme.name;
  const cover = new URL(resolveCloudflareMediaUrl(theme.coverPosterUrl || theme.image));
  cover.search = '';
  cover.hash = '';
  const image = cover.href;
  const body = JSON.stringify({ url, title, image });
  const cached = links.get(body);
  if (cached) return cached;
  const request = fetch('/api/share-link', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
    signal: AbortSignal.timeout(12000),
  }).then(async response => {
    if (!response.ok) throw new Error('Short link unavailable');
    const { code } = await response.json();
    if (!/^[A-Za-z0-9_-]{12}$/.test(code)) throw new Error('Invalid invite code');
    return 'https://nimantrancards.in/i/' + code;
  }).catch(() => {
    links.delete(body);
    return url;
  });
  links.set(body, request);
  return request;
}
