import { HCMC_BOUNDS, isWithinHcmc } from "./delivery";

export interface AddressSuggestion {
  id: string;
  name: string;
  fullAddress: string;
  lat: number;
  lng: number;
  hasHouseNumber: boolean;
  inSupportedArea: boolean;
  source: "photon" | "nominatim" | "demo";
}

interface PhotonProperties {
  osm_id?: number;
  osm_type?: string;
  name?: string;
  housenumber?: string;
  street?: string;
  district?: string;
  locality?: string;
  city?: string;
  county?: string;
  state?: string;
  country?: string;
  countrycode?: string;
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: PhotonProperties;
}

const PHOTON_URL = "https://photon.komoot.io/api/";
const HCMC_CENTER = { lat: 10.7769, lon: 106.7009 };
const CACHE_PREFIX = "mtb-addr-cache-v3:";
const memoryCache = new Map<string, AddressSuggestion[]>();

const HOUSE_NUMBER_PREFIX_RE = /^(?:số\s+)?(\d+[a-zA-Z]?(?:[/-]\d+[a-zA-Z]?)*)(?:[,\s]+)(.+)$/i;
const MONTH_STREET_RE = /^tháng\b/i;

export function extractHouseNumberPrefix(query: string): {
  houseNumber: string | null;
  streetQuery: string;
} {
  const trimmed = query.trim();
  const match = HOUSE_NUMBER_PREFIX_RE.exec(trimmed);
  if (!match) return { houseNumber: null, streetQuery: trimmed };
  const houseNumber = (match[1] ?? "").trim();
  const rest = (match[2] ?? "").trim();
  if (!houseNumber || rest.length < 2 || MONTH_STREET_RE.test(rest)) {
    return { houseNumber: null, streetQuery: trimmed };
  }
  return { houseNumber, streetQuery: rest };
}

export function applyHouseNumberToSuggestion(
  item: AddressSuggestion,
  houseNumber: string | null,
): AddressSuggestion {
  if (!houseNumber || !item.inSupportedArea) return item;
  const removeOldNumber = (text: string) => text.replace(/^(?:số\s+)?\d+[a-zA-Z]?(?:[/-]\d+[a-zA-Z]?)*\s+/, "");
  const prefix = `${houseNumber.trim()} `;
  const lowerPrefix = prefix.toLowerCase();
  const nextName = item.name.toLowerCase().startsWith(lowerPrefix) ? item.name : `${prefix}${removeOldNumber(item.name)}`;
  const nextFull = item.fullAddress.toLowerCase().startsWith(lowerPrefix)
    ? item.fullAddress
    : `${prefix}${removeOldNumber(item.fullAddress)}`;
  return {
    ...item,
    name: nextName,
    fullAddress: nextFull,
    hasHouseNumber: true,
  };
}

/** Only map-provided locations: never append a guessed ward or district. */
export function matchEnteredAddress(items: AddressSuggestion[], query: string): AddressSuggestion[] {
  const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  const entered = normalize(query);
  const district = /(?:quan\s+|q\.?\s*)(\d{1,2})\b/.exec(entered)?.[1];
  const named = ["thu duc", "binh thanh", "tan binh", "tan phu", "go vap", "phu nhuan", "binh tan", "binh chanh", "hoc mon", "cu chi", "nha be", "can gio"].find((name) => entered.includes(name));
  const { houseNumber } = extractHouseNumberPrefix(query);
  return items.filter((item) => {
    const address = normalize(item.fullAddress);
    if (named && !address.includes(named)) return false;
    if (district && !new RegExp(`(?:quan\\s+|q\\.?\\s*)${district}\\b`).test(address)) return false;
    return item.inSupportedArea;
  }).map((item) => applyHouseNumberToSuggestion(item, houseNumber));
}

function cacheKey(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

function readCache(key: string): AddressSuggestion[] | null {
  const hit = memoryCache.get(key);
  if (hit) return hit;
  try {
    if (typeof sessionStorage !== "undefined") {
      const raw = sessionStorage.getItem(CACHE_PREFIX + key);
      if (raw) {
        const parsed = JSON.parse(raw) as AddressSuggestion[];
        if (Array.isArray(parsed)) {
          memoryCache.set(key, parsed);
          return parsed;
        }
      }
    }
  } catch {
    /* ignore storage errors */
  }
  return null;
}

function writeCache(key: string, items: AddressSuggestion[]): void {
  memoryCache.set(key, items);
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(items));
    }
  } catch {
    /* ignore storage errors */
  }
}

export function parsePhotonFeatures(features: PhotonFeature[]): AddressSuggestion[] {
  const seen = new Set<string>();
  const results: AddressSuggestion[] = [];

  for (const feature of features) {
    const coords = feature.geometry?.coordinates;
    const p = feature.properties;
    if (!coords || coords.length < 2 || !p) continue;
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const streetLine = [p.housenumber, p.street].filter(Boolean).join(" ").trim();
    const primary = (p.name && p.name !== p.street ? p.name : streetLine || p.district || p.city || "").trim();
    if (!primary) continue;

    const parts = [
      p.name && p.name !== streetLine ? p.name : "",
      streetLine,
      p.locality,
      p.district,
      p.county,
      p.city,
      p.state,
    ]
      .map((s) => (s ?? "").trim())
      .filter(Boolean);

    const uniqueParts: string[] = [];
    for (const part of parts) {
      if (!uniqueParts.some((u) => u.toLowerCase() === part.toLowerCase())) {
        uniqueParts.push(part);
      }
    }
    const fullAddress = uniqueParts.join(", ");
    if (!fullAddress) continue;

    const dedupeKey = `${fullAddress.toLowerCase()}|${lat.toFixed(4)}|${lng.toFixed(4)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const inSupportedArea = isWithinHcmc({ lat, lng }, fullAddress);
    results.push({
      id: `${p.osm_type ?? "p"}-${p.osm_id ?? results.length}-${lat.toFixed(5)}-${lng.toFixed(5)}`,
      name: primary,
      fullAddress,
      lat,
      lng,
      hasHouseNumber: Boolean(p.housenumber && p.housenumber.trim()),
      inSupportedArea,
      source: "photon",
    });
  }

  // Prioritize supported HCMC results first, and cap at 7 suggestions
  const supported = results.filter((r) => r.inSupportedArea);
  const outside = results.filter((r) => !r.inSupportedArea);
  const ordered = supported.length > 0 ? [...supported, ...outside.slice(0, 2)] : outside;
  return ordered.slice(0, 7);
}

async function fetchPhotonRaw(query: string, signal?: AbortSignal): Promise<AddressSuggestion[]> {
  const url = new URL(PHOTON_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "8");
  url.searchParams.set("lat", String(HCMC_CENTER.lat));
  url.searchParams.set("lon", String(HCMC_CENTER.lon));
  url.searchParams.set(
    "bbox",
    `${HCMC_BOUNDS.minLng},${HCMC_BOUNDS.minLat},${HCMC_BOUNDS.maxLng},${HCMC_BOUNDS.maxLat}`,
  );

  const response = await fetch(url.toString(), signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error(`Photon HTTP ${response.status}`);
  }
  const data = (await response.json()) as { features?: PhotonFeature[] };
  return parsePhotonFeatures(Array.isArray(data.features) ? data.features : []);
}

export async function searchPhotonAddresses(
  query: string,
  signal?: AbortSignal,
): Promise<AddressSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const key = cacheKey(trimmed);
  const cached = readCache(key);
  if (cached) return cached;

  const { houseNumber, streetQuery } = extractHouseNumberPrefix(trimmed);
  let results = await fetchPhotonRaw(trimmed, signal);

  // If user typed a residential house number that OSM lacks, query the street name in HCMC directly
  if (houseNumber && streetQuery !== trimmed) {
    const hasExactHcmcMatch = results.some((r) => r.inSupportedArea && r.hasHouseNumber);
    const supportedCount = results.filter((r) => r.inSupportedArea).length;
    if (!hasExactHcmcMatch && supportedCount < 3) {
      const streetResults = await fetchPhotonRaw(streetQuery, signal);
      const seenIds = new Set(results.map((r) => r.id));
      const merged = [...results];
      for (const item of streetResults) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          merged.push(item);
        }
      }
      const supported = merged.filter((r) => r.inSupportedArea);
      const outside = merged.filter((r) => !r.inSupportedArea);
      results = (supported.length > 0 ? [...supported, ...outside.slice(0, 2)] : outside).slice(0, 7);
    }
  }

  if (houseNumber) {
    results = results.map((item) => applyHouseNumberToSuggestion(item, houseNumber));
  }

  writeCache(key, results);
  return results;
}