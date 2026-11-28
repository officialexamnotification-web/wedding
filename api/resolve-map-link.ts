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

function decodePlace(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' ')).trim();
  } catch {
    return value.replace(/\+/g, ' ').trim();
  }
}

function readLocation(url: URL) {
  const pathMatch = /\/maps\/(?:place|search)\/([^/@?]+)/i.exec(url.pathname);
  const rawPlace = pathMatch?.[1]
    ? decodePlace(pathMatch[1])
    : decodePlace(url.searchParams.get('query') || url.searchParams.get('q') || url.searchParams.get('destination') || '');
  const coordinateMatch =
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(url.href) ||
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/.exec(url.href);
  const lat = coordinateMatch ? Number(coordinateMatch[1]) : undefined;
  const lng = coordinateMatch ? Number(coordinateMatch[2]) : undefined;
  const parts = rawPlace.split(',').map((part) => part.trim()).filter(Boolean);
  const fullAddress = rawPlace || '';
  return {
    label: fullAddress || (lat != null && lng != null ? `${lat}, ${lng}` : url.href),
    venueName: parts[0] || '',
    cityLabel: parts.length > 2 ? parts.slice(-2).join(', ') : parts[1] || '',
    fullAddress,
    mapUrl: url.href,
    ...(lat != null && lng != null ? { lat, lng } : {}),
  };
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
      if (!location.venueName && !location.fullAddress && location.lat == null) {
        return res.status(422).json({ error: 'No venue details were found in that Maps link.' });
      }
      return res.status(200).json({ location });
    }
    return res.status(502).json({ error: 'Google Maps link has too many redirects.' });
  } catch {
    return res.status(502).json({ error: 'Could not resolve this Maps link right now.' });
  }
}
