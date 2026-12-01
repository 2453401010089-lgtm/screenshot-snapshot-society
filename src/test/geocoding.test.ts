import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolveAddress, geocodeHcmcAddress } from "@/lib/geocoding.server";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), upsert: vi.fn(), fetch: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  rpc: mocks.rpc,
  from: () => ({ select: () => ({ eq: () => ({ gt: () => ({ maybeSingle: async () => ({ data: null }) }) }) }), upsert: mocks.upsert }),
} }));
const hit = { lat: "10.7770348", lon: "106.6954880", display_name: "135 Nam Kỳ Khởi Nghĩa, Thành phố Hồ Chí Minh", address: { house_number: "135", road: "Nam Kỳ Khởi Nghĩa", city: "Thành phố Hồ Chí Minh", country_code: "vn", "ISO3166-2-lvl4": "VN-SG" } };
beforeEach(() => { vi.clearAllMocks(); mocks.rpc.mockResolvedValue({ data: true, error: null }); mocks.upsert.mockResolvedValue({ error: null }); vi.stubGlobal("fetch", mocks.fetch); });
describe("Free address geocoding", () => {
  it("accepts the optional Vietnamese street prefix without changing the destination", async () => {
    mocks.fetch.mockResolvedValue({ ok: true, json: async () => [{ ...hit, address: { ...hit.address, road: "Đường Nam Kỳ Khởi Nghĩa" } }] });
    const result = await resolveAddress("135 Nam Kỳ Khởi Nghĩa, TP. Hồ Chí Minh");
    expect(result?.lat).toBe(10.7770348);
    expect(result?.lng).toBe(106.6954880);
  });
  it("resolves a real numbered address and quotes free shipping within 3 km", async () => {
    mocks.fetch.mockResolvedValue({ ok: true, json: async () => [hit] });
    const result = await geocodeHcmcAddress("135 Nam Kỳ Khởi Nghĩa, TP. Hồ Chí Minh");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.quote.shippingFee).toBe(0);
    expect(result.quote.storeLat).toBe(10.7890552);
    expect(result.quote.storeLng).toBe(106.6987761);
  });
  it("rejects street centroids with no matching house number", async () => {
    mocks.fetch.mockResolvedValue({ ok: true, json: async () => [{ ...hit, address: { ...hit.address, house_number: undefined } }] });
    expect(await resolveAddress("135 Nam Kỳ Khởi Nghĩa, TP. Hồ Chí Minh")).toBeNull();
  });
  it("rejects unrelated roads even when the house number matches", async () => {
    mocks.fetch.mockResolvedValue({ ok: true, json: async () => [{ ...hit, address: { ...hit.address, road: "Nguyễn Huệ" } }] });
    expect(await resolveAddress("135 Nam Kỳ Khởi Nghĩa, TP. Hồ Chí Minh")).toBeNull();
  });
});