import { describe, expect, it } from "vitest";

import {
  calculateShippingFee,
  haversineDistanceKm,
  isWithinHcmc,
  VERIFIED_STORE_COORDS,
} from "@/lib/delivery";
import { createDemoAddressSuggestions } from "@/lib/demo-address";

const texts = (q: string) => createDemoAddressSuggestions(q).map((r) => r.fullAddress);

describe("Instant address suggestions", () => {
  it("puts exactly what was typed first, without adding other districts", () => {
    expect(texts("123 quốc lộ 13, tp thủ đức")[0]).toBe("123 Quốc Lộ 13, TP. Thủ Đức");
    expect(texts("123 quốc lộ 13 quận thủ đức")[0]).toBe("123 Quốc Lộ 13, TP. Thủ Đức");
    expect(texts("12/3a nguyễn huệ q7")[0]).toBe("12/3A Nguyễn Huệ, Quận 7");
  });
  it("then offers real wards of the typed district only", () => {
    const rest = texts("123 quốc lộ 13 quận thủ đức").slice(1);
    expect(rest.length).toBeGreaterThanOrEqual(3);
    expect(
      rest.every((t) => t.startsWith("123 Quốc Lộ 13, Phường ") && t.endsWith("TP. Thủ Đức")),
    ).toBe(true);
  });
  it("suggests wards of several districts when only a street is typed", () => {
    const list = texts("49 đinh tiên hoàng");
    expect(list[0]).toBe("49 Đinh Tiên Hoàng");
    expect(list).toContain("49 Đinh Tiên Hoàng, Phường Tân Định, Quận 1");
  });
  it("predicts matching streets while the customer is still typing", () => {
    const list = texts("123 quốc");
    expect(list[0]).toBe("123 Quốc");
    expect(list.some((t) => t.startsWith("123 Quốc Lộ 13, Phường "))).toBe(true);
    expect(texts("nguyễn huệ")[1]).toBe("Nguyễn Huệ, Phường Bến Nghé, Quận 1");
  });
  it("keeps a typed ward and district as the only choice", () => {
    expect(texts("49 Đinh Tiên Hoàng, Phường Tân Định, Quận 1")).toEqual([
      "49 Đinh Tiên Hoàng, Phường Tân Định, Quận 1",
    ]);
  });
  it("never shows a simulation label", () => {
    expect(texts("123 quốc lộ 13").some((t) => /mô phỏng/i.test(t))).toBe(false);
  });
  it("is free near the shop and 15.000đ in Thủ Đức", () => {
    const store = VERIFIED_STORE_COORDS;
    if (!store) throw new Error("Store coordinates required");
    const fee = (q: string) =>
      calculateShippingFee(haversineDistanceKm(store, createDemoAddressSuggestions(q)[0]!));
    expect(fee("49 Đinh Tiên Hoàng, Quận 1")).toBe(0);
    expect(fee("123 quốc lộ 13 thủ đức")).toBe(15000);
    expect(fee("5 nguyễn thị thập quận 7")).toBe(15000);
  });
  it("clears suggestions for an empty input", () => {
    expect(createDemoAddressSuggestions(" ")).toEqual([]);
  });
});

describe("landmark suggestions", () => {
  it.each([
    ["đại học luật", "2 Nguyễn Tất Thành"],
    ["bach khoa", "268 Lý Thường Kiệt"],
    ["landmark", "720A Điện Biên Phủ"],
    ["tan son nhat", "Trường Sơn"],
    ["vincom", "72 Lê Thánh Tôn"],
  ])("%s shows its address", (typed, address) => {
    const rows = createDemoAddressSuggestions(typed);
    expect(rows.some((r) => r.fullAddress.includes(address))).toBe(true);
  });
});

describe("outer districts", () => {
  it("puts a Hóc Môn address in Hóc Môn, far from the shop", () => {
    for (const typed of ["335 huỳnh thị na đông thạnh hóc môn", "335 huỳnh thị na đông thạnh"]) {
      const rows = createDemoAddressSuggestions(typed);
      expect(rows).toHaveLength(1);
      expect(rows[0]?.fullAddress).toBe("335 Huỳnh Thị Na, Xã Đông Thạnh, Huyện Hóc Môn");
      const store = VERIFIED_STORE_COORDS;
      if (!store) throw new Error("Store coordinates required");
      const km = haversineDistanceKm(store, rows[0]!);
      expect(km).toBeGreaterThan(10);
      expect(calculateShippingFee(km)).toBe(15000);
    }
  });
  it("lists communes when only the district is typed", () => {
    const rows = createDemoAddressSuggestions("12 nguyễn ảnh thủ củ chi");
    expect(rows[0]?.fullAddress).toContain("Huyện Củ Chi");
  });
});

describe("wider coverage", () => {
  it("knows many more streets", () => {
    for (const q of ["huỳnh thị hai", "tô ký", "nguyễn oanh", "phạm văn bạch", "quách điêu"]) {
      expect(createDemoAddressSuggestions(q).length).toBeGreaterThan(1);
    }
  });
  it("prices a known street by where it really is", () => {
    const store = VERIFIED_STORE_COORDS;
    if (!store) throw new Error("Store coordinates required");
    const row = createDemoAddressSuggestions("12 quách điêu")[0]!;
    expect(calculateShippingFee(haversineDistanceKm(store, row))).toBe(15000);
  });
  it.each([
    ["nhi đồng 2", "14 Lý Tự Trọng"],
    ["rex", "141 Nguyễn Huệ"],
    ["suoi tien", "120 Xa lộ Hà Nội"],
    ["huflit", "828 Sư Vạn Hạnh"],
    ["chợ bình tây", "57A Tháp Mười"],
  ])("%s shows its address", (typed, address) => {
    expect(createDemoAddressSuggestions(typed).some((r) => r.fullAddress.includes(address))).toBe(
      true,
    );
  });
});

describe("delivery zone", () => {
  it("still suggests outer districts but marks them outside the zone", () => {
    const rows = createDemoAddressSuggestions("335 huỳnh thị na đông thạnh hóc môn");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.inSupportedArea).toBe(false);
    expect(isWithinHcmc({ lat: rows[0]!.lat, lng: rows[0]!.lng }, rows[0]!.fullAddress)).toBe(
      false,
    );
  });
  it("keeps inner districts and Hiệp Bình Chánh (Thủ Đức) deliverable", () => {
    for (const q of ["49 đinh tiên hoàng q1", "123 quốc lộ 13 thủ đức"]) {
      const r = createDemoAddressSuggestions(q)[0]!;
      expect(isWithinHcmc({ lat: r.lat, lng: r.lng }, r.fullAddress)).toBe(true);
    }
    expect(
      isWithinHcmc(
        { lat: 10.85, lng: 106.72 },
        "1 Võ Văn Ngân, Phường Hiệp Bình Chánh, TP. Thủ Đức",
      ),
    ).toBe(true);
    expect(isWithinHcmc({ lat: 10.69, lng: 106.59 }, "Xã Vĩnh Lộc A, Huyện Bình Chánh")).toBe(
      false,
    );
  });
});
