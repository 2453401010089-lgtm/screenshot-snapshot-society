import { describe, expect, it } from "vitest";
import {
  parseBudget,
  productByKey,
  respond,
  selectionForKey,
  todayDeliveryText,
  type Memory,
} from "../lib/bloom-assistant";

const ctx = { path: "/collection" };

describe("Bloom assistant", () => {
  it("reads budgets written the way people write them", () => {
    expect(parseBudget("dưới 500k")).toBe(500000);
    expect(parseBudget("khoảng 600.000")).toBe(600000);
    expect(parseBudget("1tr2")).toBe(1200000);
    expect(parseBudget("1 triệu rưỡi")).toBe(1500000);
    expect(parseBudget("không nói giá")).toBeUndefined();
  });

  it("suggests real products inside the budget and the occasion", () => {
    const r = respond("quà sinh nhật cho bạn gái dưới 500k", {}, ctx);
    expect(r.products?.length).toBeGreaterThan(0);
    for (const key of r.products ?? []) {
      expect(productByKey(key)!.price).toBeLessThanOrEqual(500000);
      expect(selectionForKey(key)).not.toBeNull();
    }
    expect(r.memory.budget).toBe(500000);
  });

  it("answers 'rẻ hơn' with products cheaper than the ones it just showed", () => {
    const first = respond("tư vấn quà sinh nhật dưới 800k", {}, ctx);
    const top = Math.min(...first.products!.map((k) => productByKey(k)!.price));
    const next = respond("có mẫu rẻ hơn không", first.memory, ctx);
    for (const key of next.products ?? []) {
      expect(productByKey(key)!.price).toBeLessThan(top);
      expect(first.products).not.toContain(key);
    }
  });

  it("asks for the occasion when it has nothing to go on", () => {
    const r = respond("tư vấn giúp mình", {}, ctx);
    expect(r.products).toBeUndefined();
    expect(r.chips?.length).toBeGreaterThan(0);
  });

  it("asks for an address, then measures the next message", () => {
    const ask = respond("tính phí ship", {}, ctx);
    expect(ask.memory.awaiting).toBe("address");
    const mem: Memory = ask.memory;
    const go = respond("12 Nguyễn Huệ, quận 1", mem, ctx);
    expect(go.quoteFor).toBe("12 Nguyễn Huệ, quận 1");
  });

  it("gives the real contact details", () => {
    const r = respond("cho mình số điện thoại tiệm", {}, ctx);
    expect(r.text).toContain("0889 618 590");
    expect(r.chips?.some((c) => c.href?.startsWith("tel:"))).toBe(true);
  });

  it("knows whether today can still be delivered", () => {
    const morning = new Date("2026-12-16T03:00:00Z"); // 10:00 in Vietnam
    expect(todayDeliveryText(morning)).toContain("Hôm nay vẫn giao được");
    const evening = new Date("2026-12-16T14:00:00Z"); // 21:00 in Vietnam
    expect(todayDeliveryText(evening)).toContain("quá giờ");
  });

  it("does not make up a policy it does not have", () => {
    const r = respond("chính sách bảo hành thế nào", {}, ctx);
    expect(r.text).toContain("chưa thể xác nhận");
  });
});
