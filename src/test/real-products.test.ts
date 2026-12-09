import { describe, expect, it } from "vitest";
import { CARD_DESIGNS, CARD_ORDER, DEFAULT_SELECTION, FLOWERS, FLOWER_ORDER, PACKAGING_ORDER, SIGNATURES, SIGNATURE_ORDER, computeOrder, getSignatureDesign } from "@/lib/catalog";
import { selectionSchema } from "@/lib/order-schema";

describe("Official photo assortment", () => {
  it("offers 15 fixed Bloom Card designs without a separate paper-color choice", () => {
    expect(CARD_ORDER).toHaveLength(15);
    expect(new Set(CARD_ORDER.map((id) => CARD_DESIGNS[id].image)).size).toBe(15);
    for (const id of CARD_ORDER) {
      const selection = { ...DEFAULT_SELECTION, line: "card" as const, cardDesign: id, qrMemory: false };
      expect(selectionSchema.safeParse(selection).success).toBe(true);
      const summary = computeOrder(selection);
      expect(summary.image).toBe(CARD_DESIGNS[id].image);
      expect(summary.total).toBe(239000);
      expect(computeOrder({ ...selection, packaging: "bag" }).image).toBe(summary.image);
      expect(computeOrder({ ...selection, packaging: "rect" }).image).toBe(summary.image);
    }
  });
  it("maps the five Single Bloom flowers to 15 distinct packaging photos", () => {
    const images = FLOWER_ORDER.flatMap((flower) => PACKAGING_ORDER.map((packaging) => FLOWERS[flower].images[packaging]));
    expect(images).toHaveLength(15);
    expect(new Set(images).size).toBe(15);
  });
  it("maps Signature Bloom to 15 distinct fixed designs with the matching names", () => {
    const images = SIGNATURE_ORDER.flatMap((signature) => PACKAGING_ORDER.map((packaging) => {
      const selection = { ...DEFAULT_SELECTION, line: "signature" as const, signature, packaging };
      expect(selectionSchema.safeParse(selection).success).toBe(true);
      const summary = computeOrder(selection);
      expect(summary.variantValue).toBe(getSignatureDesign(signature, packaging).name);
      expect(summary.image).toBe(SIGNATURES[signature].images[packaging]);
      return summary.image;
    }));
    expect(images).toHaveLength(15);
    expect(new Set(images).size).toBe(15);
  });
});