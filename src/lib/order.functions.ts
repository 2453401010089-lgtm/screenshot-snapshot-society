import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { computeOrder } from "./catalog";
import { customerSchema, selectionSchema, type PlacedOrder } from "./order-schema";
import { sendOrderConfirmation } from "./order-email.server";

const inputSchema = z.object({ selection: selectionSchema, customer: customerSchema });

function makeOrderCode(date: Date): string {
  const y = String(date.getUTCFullYear()).slice(2);
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  const tail = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `MTB-${y}${m}${d}-${tail}`;
}

export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<PlacedOrder> => {
    const now = new Date();
    const orderCode = makeOrderCode(now);
    // Price is always recomputed on the server from the catalog.
    const summary = computeOrder(data.selection);

    let emailStatus: PlacedOrder["emailStatus"] = "failed";
    try {
      emailStatus = await sendOrderConfirmation({ orderCode, summary, customer: data.customer });
    } catch (err) {
      console.error("order confirmation email failed", err);
      emailStatus = "failed";
    }

    return {
      orderCode,
      createdAt: now.toISOString(),
      selection: data.selection,
      customer: data.customer,
      total: summary.total,
      emailStatus,
    };
  });
