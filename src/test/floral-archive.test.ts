import { describe, expect, it } from "vitest";

import { DEFAULT_SELECTION, computeOrder } from "@/lib/catalog";
import { ARTWORKS, BOTANICAL_ZONES, CAMPAIGN_LOOKS, CARD_ARTWORKS } from "@/lib/floral-archive";

describe("THE FLORAL ARCHIVE", () => {
  it("exhibits exactly 45 different artworks, 15 in each room", () => {
    expect(ARTWORKS).toHaveLength(45);
    expect(new Set(ARTWORKS.map((a) => a.id)).size).toBe(45);
    expect(new Set(ARTWORKS.map((a) => a.image)).size).toBe(45);
    expect(CARD_ARTWORKS).toHaveLength(15);
    expect(ARTWORKS.filter((a) => a.room === "single")).toHaveLength(15);
    expect(ARTWORKS.filter((a) => a.room === "signature")).toHaveLength(15);
  });

  it("gives every artwork its own short message", () => {
    expect(new Set(ARTWORKS.map((a) => a.message)).size).toBe(45);
    for (const a of ARTWORKS) expect(a.message.length).toBeLessThanOrEqual(70);
  });

  it("shows SINGLE BLOOM in three displays of five: bag, rectangular box, round box", () => {
    expect(BOTANICAL_ZONES.map((z) => z.packaging)).toEqual(["bag", "rect", "round"]);
    for (const zone of BOTANICAL_ZONES) {
      expect(zone.artworks).toHaveLength(5);
      expect(zone.artworks.map((a) => a.name)).toEqual(["ROSE", "TULIP", "LILY", "SUNFLOWER", "HYDRANGEA"]);
      for (const a of zone.artworks) expect(a.detail).toBe(zone.vi);
    }
  });

  it("shows SIGNATURE BLOOM in five looks of three, each with one lead piece", () => {
    expect(CAMPAIGN_LOOKS).toHaveLength(5);
    for (const look of CAMPAIGN_LOOKS) expect(look.support).toHaveLength(2);
    const all = CAMPAIGN_LOOKS.flatMap((l) => [l.lead, ...l.support]);
    expect(new Set(all.map((a) => a.id)).size).toBe(15);
  });

  it("hands the shop the exact product the visitor was looking at", () => {
    for (const a of ARTWORKS) {
      const order = computeOrder({ ...DEFAULT_SELECTION, ...a.pick });
      expect(order.image).toBe(a.image);
      expect(order.variantValue).toContain(a.name);
      expect(order.packagingLabel).toBe(a.detail);
    }
  });
});
