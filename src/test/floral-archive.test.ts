import { describe, expect, it } from "vitest";

import { DEFAULT_SELECTION, computeOrder } from "@/lib/catalog";
import { ARTWORKS, BOTANICAL_GROUPS, CARD_ARTWORKS, SALON_ARTWORKS } from "@/lib/floral-archive";

describe("THE FLORAL ARCHIVE", () => {
  it("exhibits exactly 45 different artworks, 15 in each room", () => {
    expect(ARTWORKS).toHaveLength(45);
    expect(new Set(ARTWORKS.map((a) => a.id)).size).toBe(45);
    expect(new Set(ARTWORKS.map((a) => a.image)).size).toBe(45);
    expect(CARD_ARTWORKS).toHaveLength(15);
    expect(SALON_ARTWORKS).toHaveLength(15);
    expect(BOTANICAL_GROUPS.map((g) => g.name)).toEqual(["ROSE", "TULIP", "LILY", "SUNFLOWER", "HYDRANGEA"]);
    for (const group of BOTANICAL_GROUPS) expect(group.artworks).toHaveLength(3);
  });

  it("gives every artwork its own short message", () => {
    expect(new Set(ARTWORKS.map((a) => a.message)).size).toBe(45);
    for (const a of ARTWORKS) expect(a.message.length).toBeLessThanOrEqual(70);
  });

  it("stages one centrepiece, seven pieces around it and seven in the alcoves", () => {
    const count = (role: string) => SALON_ARTWORKS.filter((a) => a.role === role).length;
    expect([count("centre"), count("arc"), count("niche")]).toEqual([1, 7, 7]);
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
