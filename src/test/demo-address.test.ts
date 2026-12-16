import { describe, expect, it } from "vitest";
import { createDemoAddressSuggestions } from "@/lib/demo-address";
import { calculateShippingFee, haversineDistanceKm, VERIFIED_STORE_COORDS } from "@/lib/delivery";

describe("Offline academic checkout suggestions", () => {
  it("keeps the typed house number and street across three related choices", () => {
    const results = createDemoAddressSuggestions("12/3A Nguyễn Huệ");
    expect(results).toHaveLength(3);
    expect(results.every((item) => item.name === "12/3A Nguyễn Huệ")).toBe(true);
    expect(new Set(results.map((item) => item.fullAddress)).size).toBe(3);
  });
  it("preserves the entered ward and district in the first choice", () => {
    expect(createDemoAddressSuggestions("49 Đinh Tiên Hoàng, Phường Tân Định, Quận 1")[0]?.fullAddress)
      .toBe("49 Đinh Tiên Hoàng, Phường Tân Định, Quận 1, TP. Hồ Chí Minh [MÔ PHỎNG]");
  });
  it("offers sample street choices when only a house number is entered", () => {
    expect(createDemoAddressSuggestions("49")[0]?.name).toBe("49 Đinh Tiên Hoàng");
  });
  it("labels every generated destination as simulated", () => {
    const results = createDemoAddressSuggestions("49 Đinh Tiên Hoàng");
    expect(results.every((item) => item.source === "demo" && item.fullAddress.endsWith("[MÔ PHỎNG]"))).toBe(true);
  });
  it("uses only the existing 0 and 15000 shipping amounts for sample positions", () => {
    const store = VERIFIED_STORE_COORDS;
    if (!store) throw new Error("Store coordinates required");
    const fees = createDemoAddressSuggestions("49 Đinh Tiên Hoàng").map((item) =>
      calculateShippingFee(haversineDistanceKm(store, item)));
    expect(fees).toEqual([0, 15000, 15000]);
  });
  it("clears suggestions for an empty input", () => {
    expect(createDemoAddressSuggestions(" ")).toEqual([]);
  });
});