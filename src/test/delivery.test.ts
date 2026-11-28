import { describe, expect, it } from "vitest";
import { calculateShippingFee, getVietnamNow, haversineDistanceKm, isWithinHcmc, validateDeliverySchedule } from "@/lib/delivery";
import { customerSchema, EMPTY_CUSTOMER } from "@/lib/order-schema";

const now = new Date("2026-11-27T03:30:00Z"); // 10:30 in Vietnam
describe("Delivery scheduling", () => {
  it("requires a delivery date", () => { expect(validateDeliverySchedule("", "12:00", now).ok).toBe(false); });
  it("requires a delivery time", () => { expect(validateDeliverySchedule("2026-11-28", "", now).ok).toBe(false); });
  it("accepts the opening boundary at 08:00", () => { expect(validateDeliverySchedule("2026-11-28", "08:00", now).ok).toBe(true); });
  it("accepts the closing boundary at 21:00", () => { expect(validateDeliverySchedule("2026-11-28", "21:00", now).ok).toBe(true); });
  it("rejects 07:59 before opening", () => { expect(validateDeliverySchedule("2026-11-28", "07:59", now).ok).toBe(false); });
  it("rejects 21:01 after closing", () => { expect(validateDeliverySchedule("2026-11-28", "21:01", now).ok).toBe(false); });
  it("accepts arbitrary minutes rather than fixed time slots", () => { expect(validateDeliverySchedule("2026-11-28", "14:37", now).ok).toBe(true); });
  it("rejects past dates", () => { expect(validateDeliverySchedule("2026-11-26", "21:00", now).ok).toBe(false); });
  it("rejects earlier times today", () => { expect(validateDeliverySchedule("2026-11-27", "10:29", now).ok).toBe(false); });
  it("rejects the minute already in progress", () => { expect(validateDeliverySchedule("2026-11-27", "10:30", now).ok).toBe(false); });
  it("uses Vietnam date across UTC midnight", () => { expect(getVietnamNow(new Date("2026-11-26T20:26:00Z")).dateStr).toBe("2026-11-27"); });
  it("rejects impossible calendar dates", () => { expect(validateDeliverySchedule("2026-02-30", "12:00", now).ok).toBe(false); });
  it("preserves exact requested date and time through validation", () => {
    const customer = customerSchema.parse({ ...EMPTY_CUSTOMER, fullName: "Khách kiểm thử", phone: "0909123456", email: "delivery-test@example.com", address: "135 Nam Kỳ Khởi Nghĩa, TP. Hồ Chí Minh", deliveryDate: "2026-11-28", deliveryTime: "14:37" });
    expect(customer.deliveryDate).toBe("2026-11-28"); expect(customer.deliveryTime).toBe("14:37");
  });
});
describe("Shipping policy", () => {
  it("charges 0 within 3 km", () => { expect(calculateShippingFee(2.99)).toBe(0); });
  it("charges 0 exactly at 3 km", () => { expect(calculateShippingFee(3)).toBe(0); });
  it("charges 15000 over 3 km", () => { expect(calculateShippingFee(3.00001)).toBe(15000); });
  it("never defaults unknown distance to free", () => { expect(() => calculateShippingFee(NaN)).toThrow(); });
  it("never rounds down across the free shipping boundary", () => {
    const km = haversineDistanceKm({ lat: 0, lng: 0 }, { lat: 3.001 / 6371 * 180 / Math.PI, lng: 0 });
    expect(km).toBeCloseTo(3.001, 6); expect(calculateShippingFee(km)).toBe(15000);
  });
  it("computes Haversine distance", () => { expect(haversineDistanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111.195, 3); });
  it("rejects coordinates outside HCMC", () => { expect(isWithinHcmc({ lat: 21.0285, lng: 105.8542 }, "Hà Nội")).toBe(false); });
  it("requires city confirmation even for nearby coordinates", () => { expect(isWithinHcmc({ lat: 10.8, lng: 106.7 }, "Địa chỉ không rõ")).toBe(false); });
});