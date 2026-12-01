import { z } from "zod";
import { STORE_ADDRESS, VERIFIED_STORE_COORDS, calculateShippingFee, haversineDistanceKm, isWithinHcmc, type Coords, type ShippingQuote } from "./delivery";

export type GeocodeResult = { ok: true; quote: ShippingQuote & { storeLat: number; storeLng: number } } | { ok: false; error: string };
const hitSchema = z.object({ lat: z.string(), lon: z.string(), display_name: z.string(), address: z.object({ house_number: z.string().optional(), road: z.string().optional(), city: z.string().optional(), state: z.string().optional(), country_code: z.string().optional(), "ISO3166-2-lvl4": z.string().optional() }) });
const resolvedSchema = z.object({ lat: z.number(), lng: z.number(), label: z.string() });
type Resolved = z.infer<typeof resolvedSchema>;
const normalize = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");

/** Resolve only a matching numbered address, never a street or city centroid. */
export async function resolveAddress(address: string): Promise<Resolved | null> {
  const house = /^\s*(\d+[a-zA-Z]?(?:[\/\-]\d+[a-zA-Z]?)*)(?:\s|,)/.exec(address)?.[1];
  if (!house) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const key = `nominatim-v4:${normalize(address)}`;
  const { data: cached } = await supabaseAdmin.from("geocode_cache").select("result").eq("address_key", key).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (cached) {
    const parsed = resolvedSchema.safeParse(cached.result);
    if (parsed.success) return parsed.data;
    if (typeof cached.result === "object" && cached.result !== null && !Array.isArray(cached.result) && cached.result["found"] === false) return null;
  }
  let claimed = false;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: slot, error: slotError } = await supabaseAdmin.rpc("claim_geocode_slot");
    if (slotError) throw new Error("Bản đồ đang bận. Vui lòng thử lại sau vài giây.");
    if (slot) { claimed = true; break; }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1100));
  }
  if (!claimed) throw new Error("Bản đồ đang bận. Vui lòng thử lại sau vài giây.");
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("countrycodes", "vn");
  url.searchParams.set("limit", "5");
  // Nominatim does not reliably understand Vietnamese administrative abbreviations.
  const query = address.replace(/(?:TP\.?\s*Hồ Chí Minh|TP\.?\s*HCM|TPHCM)/gi, "Thành phố Hồ Chí Minh");
  url.searchParams.set("q", query);
  const response = await fetch(url, { headers: { "User-Agent": "MadeToBloom/1.0 (https://screenshot-snapshot-society.lovable.app)", "Accept-Language": "vi,en;q=0.8" }, signal: AbortSignal.timeout(10000), redirect: "manual" });
  if (!response.ok) throw new Error("Dịch vụ bản đồ tạm thời không phản hồi. Vui lòng thử lại.");
  const raw: unknown = await response.json();
  const parsed = z.array(hitSchema).safeParse(raw);
  if (!parsed.success) throw new Error("Dịch vụ bản đồ trả về kết quả không hợp lệ. Vui lòng thử lại.");
  let result: Resolved | null = null;
  for (const hit of parsed.data) {
    const a = hit.address;
    const coords = { lat: Number(hit.lat), lng: Number(hit.lon) };
    const city = a.city ?? a.state ?? "";
    if (a.country_code !== "vn" || !Number.isFinite(coords.lat) || !Number.isFinite(coords.lng)) continue;
    if (!isWithinHcmc(coords, city) || (a["ISO3166-2-lvl4"] && a["ISO3166-2-lvl4"] !== "VN-SG")) continue;
    if (!a.house_number || normalize(a.house_number) !== normalize(house) || !a.road) continue;
    const road = a.road.replace(/^(?:đường|duong|street)\s+/i, "");
    if (!normalize(address).includes(normalize(road))) continue;
    result = { ...coords, label: hit.display_name };
    break;
  }
  const { error } = await supabaseAdmin.from("geocode_cache").upsert({ address_key: key, result: result ?? { found: false }, expires_at: new Date(Date.now() + (result ? 7 * 86400000 : 60000)).toISOString() });
  if (error) console.error("Geocode cache write failed", error.code);
  return result;
}

export async function geocodeHcmcAddress(rawAddress: string): Promise<GeocodeResult> {
  try {
    const destination = await resolveAddress(rawAddress.trim());
    if (!destination) return { ok: false, error: "Không xác định được số nhà và tên đường trong khu vực TP. Hồ Chí Minh được hỗ trợ. Vui lòng kiểm tra lại địa chỉ." };
    const store: Coords | null = VERIFIED_STORE_COORDS ?? await resolveAddress(STORE_ADDRESS);
    if (!store) return { ok: false, error: "Cửa hàng đang xác minh vị trí trên bản đồ nên chưa thể tính phí giao hoa. Vui lòng liên hệ cửa hàng; đơn chưa được tạo." };
    const distanceKm = haversineDistanceKm(store, destination);
    const shippingFee = calculateShippingFee(distanceKm);
    return { ok: true, quote: { normalizedAddress: destination.label, lat: destination.lat, lng: destination.lng, storeLat: store.lat, storeLng: store.lng, distanceKm, shippingFee, isFree: shippingFee === 0 } };
  } catch (error) {
    return { ok: false, error: error instanceof Error && error.message.startsWith("Bản đồ") ? error.message : "Chưa thể xác định tọa độ và phí giao hàng. Vui lòng thử lại; phí chưa được xác nhận." };
  }
}
