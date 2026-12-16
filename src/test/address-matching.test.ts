import { describe, expect, it } from "vitest";
import { matchEnteredAddress, type AddressSuggestion } from "@/lib/address-search";

const street = (address: string): AddressSuggestion => ({
  id: address, name: "Quốc lộ 13", fullAddress: address,
  lat: 10.84, lng: 106.72, hasHouseNumber: false, inSupportedArea: true, source: "photon",
});

describe("Entered address matching", () => {
  it("retains house number and excludes unrelated districts for Thu Duc", () => {
    const results = matchEnteredAddress([
      street("Quốc lộ 13, Hiệp Bình Chánh, Thủ Đức, Hồ Chí Minh"),
      street("Quốc lộ 13, Bình Thạnh, Hồ Chí Minh"),
    ], "123 quốc lộ 13 quận thủ đức");
    expect(results).toHaveLength(1);
    expect(results[0]?.fullAddress).toBe("123 Quốc lộ 13, Hiệp Bình Chánh, Thủ Đức, Hồ Chí Minh");
  });
  it("preserves an alley number", () => {
    expect(matchEnteredAddress([street("Nguyễn Huệ, Quận 1, Hồ Chí Minh")], "12/3A Nguyễn Huệ quận 1")[0]?.name).toBe("12/3A Quốc lộ 13");
  });
  it("does not invent choices when the map has no district match", () => {
    expect(matchEnteredAddress([street("Quốc lộ 13, Bình Thạnh, Hồ Chí Minh")], "123 Quốc lộ 13 Thủ Đức")).toEqual([]);
  });
  it("matches the whole numbered district rather than a prefix", () => {
    expect(matchEnteredAddress([street("Đường A, Quận 12, Hồ Chí Minh")], "12 Đường A quận 1")).toEqual([]);
  });
  it("replaces another map house number with the number entered", () => {
    const item = { ...street("99 Quốc lộ 13, Thủ Đức, Hồ Chí Minh"), name: "99 Quốc lộ 13", hasHouseNumber: true };
    expect(matchEnteredAddress([item], "123 Quốc lộ 13 Thủ Đức")[0]?.fullAddress).toBe("123 Quốc lộ 13, Thủ Đức, Hồ Chí Minh");
  });
});