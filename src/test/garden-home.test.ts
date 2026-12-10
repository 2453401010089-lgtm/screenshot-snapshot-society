import { describe, expect, it } from "vitest";
import { CARD_PRICE, PACKAGING_PRICES } from "../lib/catalog";
import { BUDGETS, matchBlooms, MATCHER_POOL, OCCASIONS, STYLES } from "../lib/bloom-matcher";
import { feelingProduct, FEELINGS } from "../lib/home-feelings";

describe("Chapter 02 feelings", () => {
  const byId = Object.fromEntries(FEELINGS.map((f) => [f.id, f]));

  it("has the four feelings", () => {
    expect(FEELINGS.map((f) => f.name)).toEqual([
      "Tỏ tình và yêu thương",
      "Tri ân và biết ơn",
      "Xin lỗi và hàn gắn",
      "Vỗ về bản thân",
    ]);
  });
  it("love uses túi mica có quai", () => {
    expect(byId["love"]?.selection.packaging).toBe("bag");
    expect(byId["love"]?.selection.line).not.toBe("card");
  });
  it("gratitude and apology use a Signature hộp mica chữ nhật or tròn", () => {
    for (const id of ["gratitude", "apology"]) {
      expect(byId[id]?.selection.line).toBe("signature");
      expect(["rect", "round"]).toContain(byId[id]?.selection.packaging);
    }
  });
  it("self-love uses a Bloom Card", () => {
    expect(byId["self"]?.selection.line).toBe("card");
  });
  it("shows four different real photos at catalog prices", () => {
    const products = FEELINGS.map(feelingProduct);
    expect(new Set(products.map((p) => p.image)).size).toBe(4);
    expect(products.map((p) => p.price)).toEqual([
      PACKAGING_PRICES.signature.bag,
      PACKAGING_PRICES.signature.rect,
      PACKAGING_PRICES.signature.round,
      CARD_PRICE,
    ]);
  });
});

describe("BLOOM MATCHER", () => {
  it("never suggests hộp mica tròn or chữ nhật outside Signature", () => {
    for (const p of MATCHER_POOL) {
      if (p.line === "single") expect(p.packaging).toBe("bag");
      if (p.packaging === "round") expect(p.line).toBe("signature");
    }
  });
  it("uses only real catalog price points as budgets", () => {
    expect(BUDGETS).toEqual([
      CARD_PRICE,
      PACKAGING_PRICES.single.bag,
      PACKAGING_PRICES.signature.bag,
      PACKAGING_PRICES.signature.round,
      PACKAGING_PRICES.signature.rect,
    ]);
  });
  it("returns 1 to 3 products within budget for every answer", () => {
    for (const o of OCCASIONS)
      for (const s of STYLES)
        for (const budget of BUDGETS) {
          const { items } = matchBlooms({ occasion: o.id, style: s.id, budget });
          expect(items.length).toBeGreaterThanOrEqual(1);
          expect(items.length).toBeLessThanOrEqual(3);
          expect(new Set(items.map((p) => p.key)).size).toBe(items.length);
          for (const p of items) expect(p.price).toBeLessThanOrEqual(budget);
        }
  });
  it("matches the occasion and style when such a product exists", () => {
    const { items, exact } = matchBlooms({ occasion: "love", style: "bold", budget: 799000 });
    expect(exact).toBe(true);
    for (const p of items) {
      expect(p.occasions).toContain("love");
      expect(p.styles).toContain("bold");
    }
  });
  it("returns nothing below the lowest price", () => {
    expect(matchBlooms({ occasion: "other", style: "sweet", budget: CARD_PRICE - 1 }).items).toEqual([]);
  });
});
