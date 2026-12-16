import { describe, expect, it } from "vitest";

import { calculateShippingFee, haversineDistanceKm, VERIFIED_STORE_COORDS } from "@/lib/delivery";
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
