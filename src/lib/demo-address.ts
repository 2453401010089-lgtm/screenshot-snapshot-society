import type { AddressSuggestion } from "./address-search";

// Sample positions for an academic demo, never a house-level geocoder.
const AREAS = [
  { label: "Phường Tân Định, Quận 1", lat: 10.79, lng: 106.70 },
  { label: "Phường 2, Quận Bình Thạnh", lat: 10.81, lng: 106.72 },
  { label: "Phường Tân Phong, Quận 7", lat: 10.73, lng: 106.71 },
] as const;

export const DEMO_ADDRESS_NOTICE = "Địa chỉ gợi ý và phí giao hàng được mô phỏng cho bài demo, không dùng để giao hàng thực tế.";

export function createDemoAddressSuggestions(query: string): AddressSuggestion[] {
  const entered = query.trim().replace(/\s+/g, " ");
  if (entered.length < 2) return [];
  const street = entered.split(",")[0]?.trim() || entered;
  // When only a house number is entered, show an explicitly sample street.
  const name = /^(?:số\s+)?\d+[a-z]?(?:[/-]\d+[a-z]?)*$/i.test(street)
    ? `${street} Đinh Tiên Hoàng`
    : street;
  const hasHouseNumber = /^(?:số\s+)?\d+[a-z]?(?:[/-]\d+[a-z]?)*(?:\s|$)/i.test(name);
  return AREAS.map((area, index) => {
    const suppliedLocation = index === 0 && entered.includes(",");
    const address = suppliedLocation ? entered : `${name}, ${area.label}`;
    const city = /hồ chí minh|ho chi minh|tp\.?\s*hcm|tphcm/i.test(address)
      ? "" : ", TP. Hồ Chí Minh";
    return {
      id: `demo-${index}-${entered}`,
      name,
      fullAddress: `${address}${city} [MÔ PHỎNG]`,
      lat: area.lat,
      lng: area.lng,
      hasHouseNumber,
      inSupportedArea: true,
      source: "demo",
    };
  });
}