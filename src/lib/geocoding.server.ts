import {
  STORE_COORDS,
  calculateShippingFee,
  haversineDistanceKm,
  isWithinHcmc,
  type ShippingQuote,
} from "./delivery";

export type GeocodeResult =
  | { ok: true; quote: ShippingQuote }
  | { ok: false; error: string };

interface NominatimHit {
  lat: string;
  lon: string;
  display_name?: string;
}

interface PhotonResponse {
  features?: Array<{
    geometry?: { coordinates?: [number, number] };
    properties?: {
      name?: string;
      street?: string;
      housenumber?: string;
      district?: string;
      city?: string;
      state?: string;
      country?: string;
    };
  }>;
}

async function searchNominatim(query: string): Promise<NominatimHit[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("countrycodes", "vn");
  url.searchParams.set("limit", "5");
  url.searchParams.set("q", query);

  const res = await fetch(url.toString(), {
    headers: {
      "User-Agent": "MadeToBloom/1.0 (https://screenshot-snapshot-society.lovable.app)",
      "Accept-Language": "vi,en;q=0.8",
    },
    redirect: "manual",
  });
  if (!res.ok) return [];
  const data = (await res.json()) as unknown;
  return Array.isArray(data) ? (data as NominatimHit[]) : [];
}

async function searchPhoton(query: string): Promise<Array<{ lat: number; lng: number; label: string }>> {
  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", query);
  url.searchParams.set("lat", String(STORE_COORDS.lat));
  url.searchParams.set("lon", String(STORE_COORDS.lng));
  url.searchParams.set("limit", "5");

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "MadeToBloom/1.0" },
    redirect: "manual",
  });
  if (!res.ok) return [];
  const data = (await res.json()) as PhotonResponse;
  const out: Array<{ lat: number; lng: number; label: string }> = [];
  for (const f of data.features ?? []) {
    const coords = f.geometry?.coordinates;
    if (!coords || coords.length < 2) continue;
    const [lng, lat] = coords;
    const p = f.properties ?? {};
    const label = [p.housenumber, p.street, p.name, p.district, p.city, p.state, p.country]
      .filter(Boolean)
      .join(", ");
    out.push({ lat, lng, label });
  }
  return out;
}

function pickBestHit(
  candidates: Array<{ lat: number; lng: number; label: string }>,
): { hit: { lat: number; lng: number; label: string } | null; hadOutsideHcmc: boolean } {
  let hadOutsideHcmc = false;
  for (const c of candidates) {
    if (!Number.isFinite(c.lat) || !Number.isFinite(c.lng)) continue;
    if (isWithinHcmc({ lat: c.lat, lng: c.lng }, c.label)) {
      return { hit: c, hadOutsideHcmc: false };
    }
    hadOutsideHcmc = true;
  }
  return { hit: null, hadOutsideHcmc };
}

export async function geocodeHcmcAddress(rawAddress: string): Promise<GeocodeResult> {
  const address = rawAddress.trim();
  if (address.length < 6) {
    return {
      ok: false,
      error: "Vui lòng nhập địa chỉ nhận hàng đầy đủ (số nhà, tên đường, phường/quận tại TP. Hồ Chí Minh).",
    };
  }

  const lower = address.toLowerCase();
  const mentionsHcmc =
    lower.includes("hồ chí minh") ||
    lower.includes("ho chi minh") ||
    lower.includes("tp.hcm") ||
    lower.includes("tphcm") ||
    lower.includes("sài gòn") ||
    lower.includes("saigon");

  const queries = mentionsHcmc ? [address] : [address, `${address}, TP. Hồ Chí Minh, Việt Nam`];
  let hadOutsideHcmc = false;

  for (const q of queries) {
    try {
      const hits = await searchNominatim(q);
      const parsed = hits.map((h) => ({
        lat: Number(h.lat),
        lng: Number(h.lon),
        label: h.display_name ?? address,
      }));
      const res = pickBestHit(parsed);
      if (res.hit) {
        const distanceKm = haversineDistanceKm(STORE_COORDS, { lat: res.hit.lat, lng: res.hit.lng });
        const shippingFee = calculateShippingFee(distanceKm);
        return {
          ok: true,
          quote: {
            normalizedAddress: res.hit.label,
            lat: res.hit.lat,
            lng: res.hit.lng,
            distanceKm,
            shippingFee,
            isFree: shippingFee === 0,
          },
        };
      }
      if (res.hadOutsideHcmc) hadOutsideHcmc = true;
    } catch {
      // fall through to backup geocoder
    }
  }

  // Backup free OSM geocoder (Photon)
  try {
    const photonQuery = mentionsHcmc ? address : `${address}, Ho Chi Minh City, Vietnam`;
    const photonHits = await searchPhoton(photonQuery);
    const res = pickBestHit(photonHits);
    if (res.hit) {
      const distanceKm = haversineDistanceKm(STORE_COORDS, { lat: res.hit.lat, lng: res.hit.lng });
      const shippingFee = calculateShippingFee(distanceKm);
      return {
        ok: true,
        quote: {
          normalizedAddress: res.hit.label || address,
          lat: res.hit.lat,
          lng: res.hit.lng,
          distanceKm,
          shippingFee,
          isFree: shippingFee === 0,
        },
      };
    }
    if (res.hadOutsideHcmc) hadOutsideHcmc = true;
  } catch {
    // ignore and return error below
  }

  if (hadOutsideHcmc) {
    return {
      ok: false,
      error:
        "Địa chỉ này nằm ngoài khu vực giao hàng TP. Hồ Chí Minh của MADE TO BLOOM. Vui lòng kiểm tra lại địa chỉ.",
    };
  }

  return {
    ok: false,
    error:
      "Không thể xác định tọa độ địa chỉ giao hàng. Vui lòng kiểm tra lại số nhà, tên đường và phường/quận tại TP. Hồ Chí Minh.",
  };
}