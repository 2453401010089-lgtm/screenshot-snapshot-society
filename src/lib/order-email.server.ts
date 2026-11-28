import type { OrderSummary } from "./catalog";
import type { CustomerInfo, EmailStatus } from "./order-schema";

/**
 * Sends the order confirmation email to the customer.
 * Real sending needs the project's email sender domain to be set up; until then
 * this reports "not_configured" so the UI never claims an email was sent.
 */
export async function sendOrderConfirmation(_args: {
  orderCode: string;
  summary: OrderSummary;
  customer: CustomerInfo;
  subtotal: number;
  shippingFee: number;
  total: number;
  distanceKm: number;
}): Promise<EmailStatus> {
  return "not_configured";
}
