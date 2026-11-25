import { describe, expect, it } from "vitest";

import { DEFAULT_SELECTION, computeOrder, formatVND } from "@/lib/catalog";
import { customerSchema } from "@/lib/order-schema";

describe("MADE TO BLOOM pricing", () => {
  it("prices BLOOM CARD at 239.000 VNĐ with free card message", () => {
    const s = computeOrder({ ...DEFAULT_SELECTION, line: "card", withMessage: true, qrMemory: false });
    expect(s.total).toBe(239000);
    expect(formatVND(s.total)).toBe("239.000 VNĐ");
  });

  it("prices SINGLE BLOOM by packaging (299k / 399k / 499k)", () => {
    expect(computeOrder({ ...DEFAULT_SELECTION, line: "single", packaging: "bag", qrMemory: false }).total).toBe(299000);
    expect(computeOrder({ ...DEFAULT_SELECTION, line: "single", packaging: "round", qrMemory: false }).total).toBe(399000);
    expect(computeOrder({ ...DEFAULT_SELECTION, line: "single", packaging: "rect", qrMemory: false }).total).toBe(499000);
  });

  it("prices SIGNATURE BLOOM by packaging (459k / 699k / 799k) and adds 35.000 VNĐ for QR Memory", () => {
    expect(computeOrder({ ...DEFAULT_SELECTION, line: "signature", packaging: "bag", qrMemory: false }).total).toBe(459000);
    expect(computeOrder({ ...DEFAULT_SELECTION, line: "signature", packaging: "round", qrMemory: false }).total).toBe(699000);
    expect(computeOrder({ ...DEFAULT_SELECTION, line: "signature", packaging: "rect", qrMemory: true }).total).toBe(834000);
  });

  it("rejects missing required fields on customer form", () => {
    const res = customerSchema.safeParse({
      fullName: "",
      phone: "123",
      email: "bad",
      address: "",
      cardMessage: "",
      qrLink: "",
      note: "",
    });
    expect(res.success).toBe(false);
  });
});
