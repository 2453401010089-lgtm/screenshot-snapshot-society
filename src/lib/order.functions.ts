import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { computeOrder } from "./catalog";
import { validateDeliverySchedule } from "./delivery";
import { geocodeHcmcAddress, type GeocodeResult } from "./geocoding.server";
import { customerSchema, selectionSchema, type PlacedOrder } from "./order-schema";
import { sendOrderConfirmation } from "./order-email.server";

const inputSchema = z.object({ selection: selectionSchema, customer: customerSchema, expectedShippingFee: z.number().int().nonnegative() });
const addressSchema = z.object({ address: z.string().trim().min(1).max(240) });

function makeOrderCode(date: Date): string {
  const y = String(date.getUTCFullYear()).slice(2);
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  const tail = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `MTB-${y}${m}${d}-${tail}`;
}

export const calculateShipping = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => addressSchema.parse(data))
  .handler(async ({ data }): Promise<GeocodeResult> => {
    return geocodeHcmcAddress(data.address);
  });

export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: true; order: PlacedOrder } | { ok: false; error: string }> => {
    const now = new Date();
    const scheduleCheck = validateDeliverySchedule(
      data.customer.deliveryDate,
      data.customer.deliveryTime,
      now,
    );
    if (!scheduleCheck.ok) {
      return { ok: false, error: scheduleCheck.message };
    }

    const geo = await geocodeHcmcAddress(data.customer.address);
    if (!geo.ok) {
      return { ok: false, error: geo.error };
    }

    const orderCode = makeOrderCode(now);
    // Price is always recomputed on the server from the catalog.
    const summary = computeOrder(data.selection);
    const subtotal = summary.total;
    const shippingFee = geo.quote.shippingFee;
    const total = subtotal + shippingFee;
    if (shippingFee !== data.expectedShippingFee) return { ok: false, error: "Phí giao hàng đã thay đổi. Vui lòng kiểm tra lại địa chỉ và xác nhận tổng tiền mới." };
    const finalSchedule = validateDeliverySchedule(data.customer.deliveryDate, data.customer.deliveryTime);
    if (!finalSchedule.ok) return { ok: false, error: finalSchedule.message };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: dbError } = await supabaseAdmin.from("orders").insert({
      order_code: orderCode,
      product_line: data.selection.line,
      product_variant: summary.variantValue,
      packaging: summary.packagingLabel,
      with_message: data.selection.withMessage,
      qr_memory: data.selection.qrMemory,
      customer_name: data.customer.fullName,
      customer_phone: data.customer.phone,
      customer_email: data.customer.email,
      delivery_address: data.customer.address,
      delivery_date: data.customer.deliveryDate,
      delivery_time: data.customer.deliveryTime,
      delivery_lat: geo.quote.lat,
      delivery_lng: geo.quote.lng,
      distance_km: geo.quote.distanceKm,
      precise_distance_km: geo.quote.distanceKm,
      store_lat: geo.quote.storeLat,
      store_lng: geo.quote.storeLng,
      subtotal,
      shipping_fee: shippingFee,
      total,
      card_message: data.customer.cardMessage,
      qr_link: data.customer.qrLink,
      note: data.customer.note,
      email_status: "not_configured",
    });
    if (dbError) {
      console.error("failed to save order", dbError);
      throw new Error("Không thể lưu đơn hàng vào hệ thống. Bạn vui lòng thử lại.");
    }

    let emailStatus: PlacedOrder["emailStatus"] = "failed";
    try {
      emailStatus = await sendOrderConfirmation({ orderCode, summary, customer: data.customer, subtotal, shippingFee, total, distanceKm: geo.quote.distanceKm });
    } catch {
      console.error("Order confirmation email failed");
    }
    const { error: statusError } = await supabaseAdmin.from("orders").update({ email_status: emailStatus }).eq("order_code", orderCode);
    if (statusError) console.error("Order email status update failed", statusError.code);

    return { ok: true, order: {
      orderCode,
      createdAt: now.toISOString(),
      selection: data.selection,
      customer: data.customer,
      distanceKm: geo.quote.distanceKm,
      subtotal,
      shippingFee,
      total,
      emailStatus,
    } };
  });
