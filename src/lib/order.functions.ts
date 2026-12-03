import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { AddressSuggestion } from "./address-search";
import { computeOrder, type MessageFontId } from "./catalog";
import { validateDeliverySchedule } from "./delivery";
import { geocodeHcmcAddress, quoteShippingForCoords, searchNominatimFallback, type GeocodeResult } from "./geocoding.server";
import { customerSchema, normalizePhone, selectionSchema, type PlacedOrder } from "./order-schema";
import { sendOrderConfirmation } from "./order-email.server";

const inputSchema = z.object({
  selection: selectionSchema,
  customer: customerSchema,
  idempotencyKey: z.string().trim().min(8).max(128),
});
const addressSchema = z.object({ address: z.string().trim().min(1).max(240) });
const fallbackSearchSchema = z.object({ query: z.string().trim().min(2).max(240) });
const lookupSchema = z.object({
  orderCode: z.string().trim().min(4).max(40),
  contact: z.string().trim().max(120).optional(),
  token: z.string().trim().max(128).optional(),
});

function makeOrderCode(date: Date): string {
  const y = String(date.getUTCFullYear()).slice(2);
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  const tail = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `MTB-${y}${m}${d}-${tail}`;
}

function makeLookupToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export interface OrderItemRecord {
  line: string;
  productName: string;
  variant: string;
  packaging: string | null;
  quantity: number;
  withMessage: boolean;
  qrMemory: boolean;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  orderCode: string;
  createdAt: string;
  status: string;
  productLine: string;
  productVariant: string;
  packaging: string | null;
  withMessage: boolean;
  qrMemory: boolean;
  items: OrderItemRecord[];
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  addressDetail: string;
  deliveryDate: string;
  deliveryTime: string;
  distanceKm: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  cardMessage: string;
  messageFont: string;
  qrLink: string;
  note: string;
  emailStatus: PlacedOrder["emailStatus"];
}

export const searchAddressFallback = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => fallbackSearchSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: true; suggestions: AddressSuggestion[] } | { ok: false; error: string }> => {
    return searchNominatimFallback(data.query);
  });

export const calculateShipping = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => addressSchema.parse(data))
  .handler(async ({ data }): Promise<GeocodeResult> => {
    return geocodeHcmcAddress(data.address);
  });

export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: true; order: PlacedOrder; deduplicated?: boolean } | { ok: false; error: string }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Idempotency check: if this key already created an order, return it instead of creating a duplicate.
    const { data: existing } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("idempotency_key", data.idempotencyKey)
      .maybeSingle();

    if (existing) {
      return {
        ok: true,
        deduplicated: true,
        order: {
          orderCode: existing.order_code,
          ...(existing.lookup_token ? { lookupToken: existing.lookup_token } : {}),
          createdAt: existing.created_at,
          selection: data.selection,
          customer: {
            ...data.customer,
            address: existing.delivery_address,
            addressDetail: existing.address_detail,
            deliveryLat: existing.delivery_lat,
            deliveryLng: existing.delivery_lng,
            deliveryDate: existing.delivery_date,
            deliveryTime: existing.delivery_time,
            cardMessage: existing.card_message,
            messageFont: (existing.message_font || "dancing-script") as MessageFontId,
            qrLink: existing.qr_link,
            note: existing.note,
          },
          distanceKm: existing.precise_distance_km ?? existing.distance_km,
          subtotal: existing.subtotal,
          shippingFee: existing.shipping_fee,
          total: existing.total,
          status: existing.status,
          emailStatus: existing.email_status as PlacedOrder["emailStatus"],
        },
      };
    }

    const now = new Date();
    const scheduleCheck = validateDeliverySchedule(
      data.customer.deliveryDate,
      data.customer.deliveryTime,
      now,
    );
    if (!scheduleCheck.ok) {
      return { ok: false, error: scheduleCheck.message };
    }

    if (data.customer.deliveryLat === null || data.customer.deliveryLng === null) {
      return { ok: false, error: "Vui lòng chọn địa chỉ nhận hàng từ danh sách gợi ý để xác định tọa độ giao hoa." };
    }

    const geo = quoteShippingForCoords(
      { lat: data.customer.deliveryLat, lng: data.customer.deliveryLng },
      data.customer.address,
    );
    if (!geo.ok) {
      return { ok: false, error: geo.error };
    }

    const orderCode = makeOrderCode(now);
    const lookupToken = makeLookupToken();
    // Price and shipping fee are always recomputed on the server from the catalog and coordinates.
    const summary = computeOrder(data.selection);
    const subtotal = summary.total;
    const shippingFee = geo.quote.shippingFee;
    const total = subtotal + shippingFee;

    const orderItems = [
      {
        line: data.selection.line,
        productName: summary.productName,
        variant: summary.variantValue,
        packaging: summary.packagingLabel,
        quantity: 1,
        withMessage: data.selection.withMessage,
        qrMemory: data.selection.qrMemory,
        unitPrice: subtotal,
        lineTotal: subtotal,
      },
    ];

    const { error: dbError } = await supabaseAdmin.from("orders").insert({
      order_code: orderCode,
      lookup_token: lookupToken,
      idempotency_key: data.idempotencyKey,
      status: "pending",
      product_line: data.selection.line,
      product_variant: summary.variantValue,
      packaging: summary.packagingLabel,
      with_message: data.selection.withMessage,
      qr_memory: data.selection.qrMemory,
      items: orderItems,
      customer_name: data.customer.fullName,
      customer_phone: data.customer.phone,
      customer_email: data.customer.email,
      delivery_address: data.customer.address,
      address_detail: data.customer.addressDetail,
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
      message_font: data.customer.messageFont,
      qr_link: data.customer.qrLink,
      note: data.customer.note,
      email_status: "not_configured",
    });
    if (dbError) {
      if (dbError.code === "23505") {
        const { data: raced } = await supabaseAdmin
          .from("orders")
          .select("*")
          .eq("idempotency_key", data.idempotencyKey)
          .maybeSingle();
        if (raced) {
          return {
            ok: true,
            deduplicated: true,
            order: {
              orderCode: raced.order_code,
              ...(raced.lookup_token ? { lookupToken: raced.lookup_token } : {}),
              createdAt: raced.created_at,
              selection: data.selection,
              customer: data.customer,
              distanceKm: raced.precise_distance_km ?? raced.distance_km,
              subtotal: raced.subtotal,
              shippingFee: raced.shipping_fee,
              total: raced.total,
              status: raced.status,
              emailStatus: raced.email_status as PlacedOrder["emailStatus"],
            },
          };
        }
      }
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
      lookupToken,
      createdAt: now.toISOString(),
      selection: data.selection,
      customer: data.customer,
      distanceKm: geo.quote.distanceKm,
      subtotal,
      shippingFee,
      total,
      status: "pending",
      emailStatus,
    } };
  });

export const lookupOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => lookupSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: true; order: OrderRecord } | { ok: false; error: string }> => {
    const code = data.orderCode.trim().toUpperCase();
    const token = (data.token ?? "").trim();
    const contact = (data.contact ?? "").trim();

    if (!token && !contact) {
      return { ok: false, error: "Vui lòng nhập số điện thoại hoặc email đã dùng khi đặt hàng." };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("order_code", code)
      .maybeSingle();

    if (error || !row) {
      return { ok: false, error: "Không tìm thấy đơn hàng khớp với thông tin đã nhập." };
    }

    const tokenMatch = Boolean(token && row.lookup_token && token === row.lookup_token);
    const phoneMatch = Boolean(contact && normalizePhone(contact) === normalizePhone(row.customer_phone));
    const emailMatch = Boolean(contact && contact.toLowerCase() === row.customer_email.toLowerCase());

    if (!tokenMatch && !phoneMatch && !emailMatch) {
      return { ok: false, error: "Không tìm thấy đơn hàng khớp với thông tin đã nhập." };
    }

    return {
      ok: true,
      order: {
        orderCode: row.order_code,
        createdAt: row.created_at,
        status: row.status,
        productLine: row.product_line,
        productVariant: row.product_variant,
        packaging: row.packaging,
        withMessage: row.with_message,
        qrMemory: row.qr_memory,
        items: Array.isArray(row.items) ? (row.items as unknown as OrderItemRecord[]) : [],
        customerName: row.customer_name,
        customerPhone: row.customer_phone,
        customerEmail: row.customer_email,
        deliveryAddress: row.delivery_address,
        addressDetail: row.address_detail,
        deliveryDate: row.delivery_date,
        deliveryTime: row.delivery_time,
        distanceKm: row.precise_distance_km ?? row.distance_km,
        subtotal: row.subtotal,
        shippingFee: row.shipping_fee,
        total: row.total,
        cardMessage: row.card_message,
        messageFont: row.message_font,
        qrLink: row.qr_link,
        note: row.note,
        emailStatus: row.email_status as PlacedOrder["emailStatus"],
      },
    };
  });
