import { describe, expect, it } from "vitest";

import {
  applyHouseNumberToSuggestion,
  extractHouseNumberPrefix,
  parsePhotonFeatures,
} from "@/lib/address-search";
import { getSuggestedDeliveryDate, validateDeliverySchedule } from "@/lib/delivery";
import { customerSchema } from "@/lib/order-schema";

describe("Stage 1 — 2-hour same-day lead time", () => {
  // 2026-12-03 10:00 Vietnam time (UTC+7) = 2026-12-03T03:00:00Z
  const now10am = new Date("2026-12-03T03:00:00Z");

  it("rejects same-day delivery less than 2 hours from now", () => {
    const res = validateDeliverySchedule("2026-12-03", "11:30", now10am);
    expect(res.ok).toBe(false);
  });

  it("accepts same-day delivery at least 2 hours from now", () => {
    const res = validateDeliverySchedule("2026-12-03", "12:00", now10am);
    expect(res.ok).toBe(true);
  });

  it("suggests next day when fewer than 2 hours remain before 21:00", () => {
    // 19:30 Vietnam time = 12:30Z
    const now1930 = new Date("2026-12-03T12:30:00Z");
    const suggestion = getSuggestedDeliveryDate(now1930);
    expect(suggestion.todayUnavailable).toBe(true);
    expect(suggestion.dateStr).toBe("2026-12-04");
  });
});

describe("Stage 1 — Photon address parsing", () => {
  it("accepts POIs without house numbers and prioritizes HCMC results", () => {
    const items = parsePhotonFeatures([
      {
        geometry: { coordinates: [106.698, 10.772] },
        properties: { osm_id: 1, name: "Chợ Bến Thành", district: "Quận 1", city: "Thành phố Hồ Chí Minh" },
      },
      {
        geometry: { coordinates: [105.85, 21.028] },
        properties: { osm_id: 2, name: "Hồ Hoàn Kiếm", city: "Hà Nội" },
      },
    ]);
    expect(items[0]?.name).toBe("Chợ Bến Thành");
    expect(items[0]?.hasHouseNumber).toBe(false);
    expect(items[0]?.inSupportedArea).toBe(true);
    expect(items[1]?.inSupportedArea).toBe(false);
  });
});

describe("Stage 1 — Customer validation rules", () => {
  const base = {
    fullName: "Nguyễn Minh Anh",
    phone: "0909123456",
    email: "minhanh@example.com",
    address: "Chợ Bến Thành, Quận 1, Thành phố Hồ Chí Minh",
    addressDetail: "Cổng Nam",
    deliveryLat: 10.772,
    deliveryLng: 106.698,
    deliveryDate: "2026-12-05",
    deliveryTime: "14:00",
    cardMessage: "Chúc mừng sinh nhật",
    messageFont: "dancing-script" as const,
    qrLink: "https://example.com/memory",
    note: "",
  };

  it("accepts valid 10-digit 0xx and +84xxxxxxxxx phones", () => {
    expect(customerSchema.safeParse(base).success).toBe(true);
    expect(customerSchema.safeParse({ ...base, phone: "+84909123456" }).success).toBe(true);
    expect(customerSchema.safeParse({ ...base, phone: "09091234567" }).success).toBe(false);
  });

  it("enforces 100-character limit on cardMessage", () => {
    expect(customerSchema.safeParse({ ...base, cardMessage: "a".repeat(100) }).success).toBe(true);
    expect(customerSchema.safeParse({ ...base, cardMessage: "a".repeat(101) }).success).toBe(false);
  });

  it("validates http/https URLs for qrLink", () => {
    expect(customerSchema.safeParse({ ...base, qrLink: "" }).success).toBe(true);
    expect(customerSchema.safeParse({ ...base, qrLink: "http://example.com/a" }).success).toBe(true);
    expect(customerSchema.safeParse({ ...base, qrLink: "javascript:alert(1)" }).success).toBe(false);
    expect(customerSchema.safeParse({ ...base, qrLink: "not-a-url" }).success).toBe(false);
  });
});

describe("Stage 1 — House number prefix extraction", () => {
  it("extracts Vietnamese house numbers and alley numbers before street names", () => {
    expect(extractHouseNumberPrefix("45 Nguyễn Thị Minh Khai")).toEqual({
      houseNumber: "45",
      streetQuery: "Nguyễn Thị Minh Khai",
    });
    expect(extractHouseNumberPrefix("12/3B Lê Văn Sỹ")).toEqual({
      houseNumber: "12/3B",
      streetQuery: "Lê Văn Sỹ",
    });
    expect(extractHouseNumberPrefix("Số 2A-4A, Tôn Đức Thắng")).toEqual({
      houseNumber: "2A-4A",
      streetQuery: "Tôn Đức Thắng",
    });
  });

  it("does not misclassify street names starting with dates or landmarks", () => {
    expect(extractHouseNumberPrefix("3 Tháng 2, Quận 10")).toEqual({
      houseNumber: null,
      streetQuery: "3 Tháng 2, Quận 10",
    });
    expect(extractHouseNumberPrefix("Chợ Bến Thành")).toEqual({
      houseNumber: null,
      streetQuery: "Chợ Bến Thành",
    });
  });

  it("prepends typed house number onto street suggestions while preserving coordinates", () => {
    const streetSuggestion = {
      id: "w-1",
      name: "Đường Lê Văn Sỹ",
      fullAddress: "Đường Lê Văn Sỹ, Phường 13, Quận 3, TP. Hồ Chí Minh",
      lat: 10.788,
      lng: 106.678,
      hasHouseNumber: false,
      inSupportedArea: true,
      source: "photon" as const,
    };
    const merged = applyHouseNumberToSuggestion(streetSuggestion, "123/45");
    expect(merged.name).toBe("123/45 Đường Lê Văn Sỹ");
    expect(merged.fullAddress).toBe("123/45 Đường Lê Văn Sỹ, Phường 13, Quận 3, TP. Hồ Chí Minh");
    expect(merged.lat).toBe(10.788);
    expect(merged.lng).toBe(106.678);
    expect(merged.hasHouseNumber).toBe(true);
  });
});