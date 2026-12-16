import type { OrderSummary } from "./catalog";
import { formatVND } from "./catalog";
import type { PlacedOrder } from "./order-schema";

/**
 * Browser-side order confirmation through EmailJS (free plan, sends through the shop's Gmail).
 * These three values are public by design (they ship to the browser). Fill them in from the
 * EmailJS dashboard: Email Services -> Service ID, Email Templates -> Template ID, Account -> Public Key.
 */
export const EMAILJS_SERVICE_ID = "service_sqgdm28";
export const EMAILJS_TEMPLATE_ID = "template_850ah02";
export const EMAILJS_PUBLIC_KEY = "s90jRSxJB6r0uoYYK";

const SHOP_EMAIL = "madetobloom.official@gmail.com";

export const emailJsConfigured = () =>
  Boolean(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY);

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function formatDate(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value;
}

export function buildTemplateParams(order: PlacedOrder, summary: OrderSummary): Record<string, string> {
  const { customer } = order;
  const itemsHtml = summary.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eadfd9">${esc(i.label)}<br><span style="font-size:12px;color:#7a6a66">${esc(i.detail)}</span></td><td style="padding:8px 0;border-bottom:1px solid #eadfd9;text-align:right;white-space:nowrap">${i.price === 0 ? "Miễn phí" : esc(formatVND(i.price))}</td></tr>`,
    )
    .join("");
  return {
    to_email: customer.email,
    shop_email: SHOP_EMAIL,
    customer_name: customer.fullName,
    order_code: order.orderCode,
    items_html: itemsHtml,
    product: `${summary.productName} · ${summary.variantValue}`,
    shipping: order.shippingFee === 0 ? "Miễn phí" : formatVND(order.shippingFee),
    total: formatVND(order.total),
    phone: customer.phone,
    address: [customer.address, customer.addressDetail].filter(Boolean).join(", "),
    delivery_time: [formatDate(customer.deliveryDate), customer.deliveryTime].filter(Boolean).join(" · "),
    card_message: customer.cardMessage || "Không có",
    note: customer.note || "Không có",
  };
}

export async function sendEmailJsConfirmation(
  order: PlacedOrder,
  summary: OrderSummary,
): Promise<boolean> {
  if (!emailJsConfigured()) return false;
  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      template_params: buildTemplateParams(order, summary),
    }),
  });
  return response.ok;
}
