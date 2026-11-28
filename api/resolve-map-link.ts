import { parseGoogleMapsUrlLocally } from '../src/utils/locationParser.ts';

type ApiRequest = {
  method?: string;
  body?: unknown;
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => unknown;
};

const isGoogleMapsHost = (hostname: string) =>
  hostname === 'maps.app.goo.gl' ||
  hostname === 'goo.gl' ||
  hostname === 'google.com' ||
  hostname === 'www.google.com' ||
  hostname === 'maps.google.com' ||
  /^maps\.google\.[a-z.]+$/i.test(hostname) ||
  /^www\.google\.(?:[a-z]{2,3}|co\.[a-z]{2,3})$/i.test(hostname);

function getSafeGoogleUrl(raw: string, base?: string): URL | null {
  try {
    const normalized = raw.trim().startsWith('http') ? raw.trim() : `https://${raw.trim()}`;
    const url = new URL(normalized, base);
    if (url.protocol !== 'https:' || url.username || url.password || !isGoogleMapsHost(url.hostname)) return null;
    if (url.hostname !== 'maps.app.goo.gl' && url.hostname !== 'goo.gl' && !/\/maps(?:\/|$)/i.test(url.pathname)) return null;
    return url;
  } catch {
    return null;
  }
}

function readLocation(url: URL) {
  const parsed = parseGoogleMapsUrlLocally(url.href);
  if (!parsed) return null;
  const hasCoordinates = parsed.lat != null && parsed.lng != null;
  if (!parsed.venueName && !parsed.fullAddress && !hasCoordinates) return null;
  return parsed;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  const body = req.body && typeof req.body === 'object' ? (req.body as { url?: unknown }) : {};
  if (typeof body.url !== 'string' || body.url.length > 2048) {
    return res.status(400).json({ error: 'Paste a valid Google Maps link.' });
  }

  const startingUrl = getSafeGoogleUrl(body.url);
  if (!startingUrl) return res.status(400).json({ error: 'Only Google Maps links can be resolved.' });
  let current: URL = startingUrl;

  try {
    for (let redirectCount = 0; redirectCount <= 5; redirectCount += 1) {
      const response: Response = await fetch(current.href, {
        redirect: 'manual',
        headers: { Accept: 'text/html,application/xhtml+xml', 'User-Agent': 'Mozilla/5.0 NimantranInvite/1.0' },
        signal: AbortSignal.timeout(7000),
      });
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const destination: string | null = response.headers.get('location');
        const next: URL | null = destination ? getSafeGoogleUrl(destination, current.href) : null;
        if (!next) return res.status(502).json({ error: 'Google Maps did not provide a valid destination.' });
        current = next;
        continue;
      }
      if (!response.ok) return res.status(502).json({ error: 'Google Maps could not resolve that link.' });
      const location = readLocation(current);
      if (!location) {
        return res.status(422).json({ error: 'No venue details were found in that Maps link.' });
      }
      return res.status(200).json({ location });
    }
    return res.status(502).json({ error: 'Google Maps link has too many redirects.' });
  } catch {
    return res.status(502).json({ error: 'Could not resolve this Maps link right now.' });
  }
}
