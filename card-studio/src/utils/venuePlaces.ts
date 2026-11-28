export interface VenuePlaceSuggestion {
  address: string;
  latitude: number;
  longitude: number;
  venueName?: string;
  cityLabel?: string;
}

type PhotonFeature = {
  geometry?: { coordinates?: number[] };
  properties?: Record<string, unknown>;
};

function asText(properties: Record<string, unknown>, key: string): string {
  const value = properties[key];
  return typeof value === 'string' ? value.trim() : '';
}

function formatAddress(properties: Record<string, unknown>): string {
  const parts = [
    asText(properties, 'name'),
    [asText(properties, 'housenumber'), asText(properties, 'street')].filter(Boolean).join(' '),
    asText(properties, 'neighbourhood'),
    asText(properties, 'suburb'),
    asText(properties, 'locality'),
    asText(properties, 'city') || asText(properties, 'town') || asText(properties, 'village'),
    asText(properties, 'district') || asText(properties, 'county'),
    asText(properties, 'state'),
    asText(properties, 'postcode'),
    asText(properties, 'country'),
  ];
  const unique: string[] = [];
  for (const part of parts) {
    const normalized = part.toLocaleLowerCase();
    if (part && !unique.some((existing) => existing.toLocaleLowerCase() === normalized)) unique.push(part);
  }
  return unique.join(', ');
}

function toVenuePlace(feature: PhotonFeature | undefined): VenuePlaceSuggestion | null {
  if (!feature) return null;
  const [longitude, latitude] = feature.geometry?.coordinates || [];
  const properties = feature.properties || {};
  const address = formatAddress(properties);
  if (!address || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const cityParts = [
    asText(properties, 'city') || asText(properties, 'town') || asText(properties, 'village'),
    asText(properties, 'state'),
    asText(properties, 'country'),
  ].filter(Boolean);
  const uniqueCityParts = cityParts.filter(
    (part, index) => cityParts.findIndex((candidate) => candidate.toLocaleLowerCase() === part.toLocaleLowerCase()) === index,
  );
  return {
    address,
    latitude: latitude as number,
    longitude: longitude as number,
    venueName: asText(properties, 'name') || asText(properties, 'street') || address.split(',')[0]?.trim(),
    cityLabel: uniqueCityParts.join(', '),
  };
}

export async function searchVenuePlaces(query: string, signal?: AbortSignal): Promise<VenuePlaceSuggestion[]> {
  const term = query.trim();
  if (term.length < 3) return [];

  const withoutPlusCode = term.replace(/\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/gi, ' ');
  const withoutPinAndCountry = withoutPlusCode
    .replace(/\b\d{5,6}\b/g, ' ')
    .replace(/\bIndia\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ')
    .trim();
  const addressParts = withoutPinAndCountry.split(',').map((part) => part.trim()).filter(Boolean);
  const venueName = addressParts[0] || '';
  const shortVenueQuery = addressParts.length > 1
    ? [...new Set([venueName, ...addressParts.slice(-3)].filter(Boolean))].join(', ')
    : '';
  const queries = [...new Set([term, withoutPinAndCountry, shortVenueQuery].filter((value) => value.length >= 3))];

  for (const searchTerm of queries) {
    if (signal?.aborted) return [];
    const url = new URL('https://photon.komoot.io/api/');
    url.searchParams.set('q', searchTerm);
    url.searchParams.set('limit', '8');
    url.searchParams.set('lang', 'en');
    // India bias matches the primary audience while still returning global results.
    url.searchParams.set('lat', '22.5');
    url.searchParams.set('lon', '79');
    url.searchParams.set('zoom', '5');

    const response = await fetch(url.toString(), { headers: { Accept: 'application/json' }, signal });
    if (!response.ok) throw new Error('Address search is temporarily unavailable. You can still paste a Google Maps link.');
    const payload = await response.json() as { features?: PhotonFeature[] };
    const places = (payload.features || []).flatMap((feature) => {
      const place = toVenuePlace(feature);
      return place ? [place] : [];
    }).filter((place, index, allPlaces) => allPlaces.findIndex((candidate) =>
      candidate.address.toLocaleLowerCase() === place.address.toLocaleLowerCase(),
    ) === index);
    if (places.length) return places;
  }
  return [];
}

export async function reverseVenuePlace(latitude: number, longitude: number, signal?: AbortSignal): Promise<VenuePlaceSuggestion | null> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const url = new URL('https://photon.komoot.io/reverse');
  url.searchParams.set('lat', String(latitude));
  url.searchParams.set('lon', String(longitude));
  url.searchParams.set('lang', 'en');
  const response = await fetch(url.toString(), { headers: { Accept: 'application/json' }, signal });
  if (!response.ok) throw new Error('Address lookup is temporarily unavailable.');
  const payload = await response.json() as { features?: PhotonFeature[] };
  return toVenuePlace(payload.features?.[0]);
}

export function makeGoogleMapsTarget(place: VenuePlaceSuggestion): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.latitude},${place.longitude}`)}`;
}

