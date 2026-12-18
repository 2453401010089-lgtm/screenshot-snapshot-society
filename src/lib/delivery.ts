export interface Coords {
  lat: number;
  lng: number;
}

export interface ShippingQuote {
  normalizedAddress: string;
  lat: number;
  lng: number;
  distanceKm: number;
  shippingFee: number;
  isFree: boolean;
}

export const STORE_ADDRESS = "49 Đinh Tiên Hoàng, phường Tân Định, TP. Hồ Chí Minh";
// Verified from the owner's Google Maps pin: https://maps.app.goo.gl/McSi9ufvFyrCsYfx5
export const VERIFIED_STORE_COORDS: Coords | null = { lat: 10.7890552, lng: 106.6987761 };

export const FREE_SHIPPING_RADIUS_KM = 3;
export const STANDARD_SHIPPING_FEE = 15000;

export const DELIVERY_START_HOUR = 8;
export const DELIVERY_END_HOUR = 21;
export const MIN_LEAD_TIME_HOURS = 2;
export const DELIVERY_TIME_NOTICE = "Your selected delivery time is subject to store confirmation.";

export const HCMC_BOUNDS = {
  minLat: 10.35,
  maxLat: 11.2,
  minLng: 106.35,
  maxLng: 107.05,
} as const;

const EARTH_RADIUS_KM = 6371;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Never round before applying the 3 km policy. */
export function haversineDistanceKm(a: Coords, b: Coords): number {
  for (const coords of [a, b]) {
    if (!Number.isFinite(coords.lat) || !Number.isFinite(coords.lng) || Math.abs(coords.lat) > 90 || Math.abs(coords.lng) > 180) throw new Error("Invalid coordinates");
  }
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = Math.min(1, Math.max(0, sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng));
  const dist = 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return dist;
}

/** Store shipping policy: ≤ 3 km is free, > 3 km is 15.000 VNĐ. */
export function calculateShippingFee(distanceKm: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) {
    throw new Error("Invalid distance");
  }
  return distanceKm <= FREE_SHIPPING_RADIUS_KM ? 0 : STANDARD_SHIPPING_FEE;
}

/** The shop delivers inside the city only: the outer districts (huyện) are outside the delivery zone. */
const OUTER_DISTRICT_WORDS = [
  "hóc môn",
  "hoc mon",
  "củ chi",
  "cu chi",
  "nhà bè",
  "nha be",
  "cần giờ",
  "can gio",
];
export function isOuterDistrictLabel(label: string): boolean {
  const lower = label.toLowerCase();
  if (OUTER_DISTRICT_WORDS.some((w) => lower.includes(w))) return true;
  // "Bình Chánh" is a district, but "Hiệp Bình Chánh" is a ward of Thủ Đức.
  return /(?<!hiệp\s)(?<!hiep\s)\bb[iì]nh ch[aá]nh\b/i.test(lower);
}

/** Checks whether coordinates (and optional geocoder label) are inside Ho Chi Minh City. */
export function isWithinHcmc(coords: Coords, label?: string): boolean {
  const inBounds =
    coords.lat >= HCMC_BOUNDS.minLat &&
    coords.lat <= HCMC_BOUNDS.maxLat &&
    coords.lng >= HCMC_BOUNDS.minLng &&
    coords.lng <= HCMC_BOUNDS.maxLng;
  if (!inBounds) return false;
  if (!label) return false;

  const lower = label.toLowerCase();
  const outsideKeywords = [
    "bình dương",
    "binh duong",
    "đồng nai",
    "dong nai",
    "long an",
    "tây ninh",
    "tay ninh",
    "bà rịa",
    "ba ria",
    "vũng tàu",
    "vung tau",
    "tiền giang",
    "tien giang",
    "hà nội",
    "ha noi",
    "đà nẵng",
    "da nang",
    "cần thơ",
    "can tho",
    "biên hòa",
    "bien hoa",
    "dĩ an",
    "di an",
    "thuận an",
    "thuan an",
    "thủ dầu một",
    "thu dau mot",
    "nhơn trạch",
    "nhon trach",
    "long thành",
    "long thanh",
    "bến lức",
    "ben luc",
    "đức hòa",
    "duc hoa",
  ];
  if (outsideKeywords.some((k) => lower.includes(k))) return false;
  if (isOuterDistrictLabel(lower)) return false;

  const hcmcKeywords = [
    "hồ chí minh",
    "ho chi minh",
    "thủ đức",
    "thu duc",
    "sài gòn",
    "saigon",
    "tp.hcm",
    "tphcm",
    "quận ",
    "district ",
    "bình thạnh",
    "binh thanh",
    "tân bình",
    "tan binh",
    "tân phú",
    "tan phu",
    "phú nhuận",
    "phu nhuan",
    "gò vấp",
    "go vap",
    "bình tân",
    "binh tan",
    "bình chánh",
    "binh chanh",
    "hóc môn",
    "hoc mon",
    "củ chi",
    "cu chi",
    "nhà bè",
    "nha be",
    "cần giờ",
    "can gio",
  ];
  if (hcmcKeywords.some((k) => lower.includes(k))) return true;

  return false;
}

/** Returns current date (YYYY-MM-DD) and time (HH:mm) in Asia/Ho_Chi_Minh (UTC+7). */
export function getVietnamNow(now: Date = new Date()): {
  dateStr: string;
  timeStr: string;
  hour: number;
  minute: number;
  minutesOfDay: number;
} {
  const shifted = new Date(now.getTime() + VN_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  return {
    dateStr: `${y}-${m}-${d}`,
    timeStr: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
  };
}

function parseTimeMinutes(timeStr: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(timeStr.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function isValidDateStr(dateStr: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export type ScheduleValidation =
  | { ok: true }
  | { ok: false; field: "deliveryDate" | "deliveryTime"; message: string };

export function validateDeliverySchedule(
  dateStr: string,
  timeStr: string,
  now: Date = new Date(),
): ScheduleValidation {
  if (!dateStr || !isValidDateStr(dateStr)) {
    return { ok: false, field: "deliveryDate", message: "Vui lòng chọn ngày giao hàng hợp lệ" };
  }
  const mins = parseTimeMinutes(timeStr);
  if (mins === null) {
    return { ok: false, field: "deliveryTime", message: "Vui lòng chọn giờ giao hàng hợp lệ" };
  }
  if (mins < DELIVERY_START_HOUR * 60 || mins > DELIVERY_END_HOUR * 60) {
    return {
      ok: false,
      field: "deliveryTime",
      message: "Giờ giao hàng chỉ áp dụng từ 08:00 đến 21:00",
    };
  }

  const vn = getVietnamNow(now);
  if (dateStr < vn.dateStr) {
    return { ok: false, field: "deliveryDate", message: "Không thể chọn ngày giao hàng đã qua" };
  }
  if (dateStr === vn.dateStr && mins <= vn.minutesOfDay) {
    return {
      ok: false,
      field: "deliveryTime",
      message: "Không thể chọn giờ giao hàng đã qua, vui lòng chọn thời điểm muộn hơn",
    };
  }
  const minSameDayMinutes = vn.minutesOfDay + MIN_LEAD_TIME_HOURS * 60;
  if (dateStr === vn.dateStr && mins < minSameDayMinutes) {
    return {
      ok: false,
      field: "deliveryTime",
      message: `Giao trong ngày cần đặt trước tối thiểu ${MIN_LEAD_TIME_HOURS} giờ. Vui lòng chọn giờ muộn hơn hoặc chuyển sang ngày kế tiếp.`,
    };
  }

  return { ok: true };
}

/** Returns today's date in Vietnam time if a same-day slot is still available, otherwise tomorrow. */
export function getSuggestedDeliveryDate(now: Date = new Date()): {
  dateStr: string;
  todayUnavailable: boolean;
  minTodayTime: string | null;
} {
  const vn = getVietnamNow(now);
  const minMinutes = Math.max(DELIVERY_START_HOUR * 60, vn.minutesOfDay + MIN_LEAD_TIME_HOURS * 60);
  if (minMinutes <= DELIVERY_END_HOUR * 60) {
    const hh = String(Math.floor(minMinutes / 60)).padStart(2, "0");
    const mm = String(minMinutes % 60).padStart(2, "0");
    return { dateStr: vn.dateStr, todayUnavailable: false, minTodayTime: `${hh}:${mm}` };
  }
  const tomorrow = new Date(now.getTime() + VN_OFFSET_MS + 86400000);
  const y = tomorrow.getUTCFullYear();
  const m = String(tomorrow.getUTCMonth() + 1).padStart(2, "0");
  const d = String(tomorrow.getUTCDate()).padStart(2, "0");
  return { dateStr: `${y}-${m}-${d}`, todayUnavailable: true, minTodayTime: null };
}

export function formatDistanceKm(km: number): string {
  return `${km.toFixed(1).replace(".", ",")} km`;
}

export function formatDateVi(dateStr: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return dateStr;
  return `${m[3]}/${m[2]}/${m[1]}`;
}