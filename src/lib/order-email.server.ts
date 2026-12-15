import { formatVND, type OrderSummary } from "./catalog";
import type { CustomerInfo, EmailStatus } from "./order-schema";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const SHOP_NAME = "MADE TO BLOOM";
const DEFAULT_SENDER = "madetobloom.official@gmail.com";

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

interface ConfirmationArgs {
  orderCode: string;
  summary: OrderSummary;
  customer: CustomerInfo;
  subtotal: number;
  shippingFee: number;
  total: number;
  distanceKm: number;
}

function formatDeliveryDate(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value;
}

function buildHtml(a: ConfirmationArgs): string {
  const { customer, summary } = a;
  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 0;color:#7a6a66;width:38%;vertical-align:top">${esc(label)}</td><td style="padding:6px 0;color:#2b1a1a">${value}</td></tr>`;
  const lines = summary.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eadfd9;color:#2b1a1a">${esc(i.label)}<br><span style="font-size:12px;color:#7a6a66">${esc(i.detail)}</span></td><td style="padding:8px 0;border-bottom:1px solid #eadfd9;text-align:right;white-space:nowrap;color:#2b1a1a">${i.price === 0 ? "Miễn phí" : esc(formatVND(i.price))}</td></tr>`,
    )
    .join("");
  const shipping = a.shippingFee === 0 ? "Miễn phí" : esc(formatVND(a.shippingFee));
  const address = [customer.address, customer.addressDetail].filter(Boolean).join(", ");
  const when = [formatDeliveryDate(customer.deliveryDate), customer.deliveryTime]
    .filter(Boolean)
    .join(" · ");

  return `<!doctype html><html lang="vi"><body style="margin:0;background:#f6efe9;font-family:Georgia,'Times New Roman',serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6efe9;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdfb">
<tr><td style="background:#5c1a2b;padding:28px 32px;text-align:center;color:#f6efe9;letter-spacing:6px;font-size:20px">${SHOP_NAME}</td></tr>
<tr><td style="padding:32px">
<p style="margin:0;font-size:12px;letter-spacing:3px;color:#9a6b5b">ĐƠN HÀNG ĐÃ ĐƯỢC GHI NHẬN</p>
<h1 style="margin:8px 0 4px;font-size:26px;font-weight:400;color:#5c1a2b">Cảm ơn ${esc(customer.fullName)}</h1>
<p style="margin:0 0 20px;color:#2b1a1a;font-family:Arial,sans-serif;font-size:14px;line-height:1.7">Chúng mình đã nhận đơn của bạn và sẽ liên hệ xác nhận sớm. Mã đơn hàng của bạn:</p>
<p style="margin:0 0 24px;padding:14px;text-align:center;background:#f6efe9;color:#5c1a2b;font-size:22px;letter-spacing:4px">${esc(a.orderCode)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;font-size:14px">
${lines}
<tr><td style="padding:8px 0;color:#7a6a66">Phí giao hoa</td><td style="padding:8px 0;text-align:right;color:#2b1a1a">${shipping}</td></tr>
<tr><td style="padding:10px 0;color:#5c1a2b;font-weight:bold">Tổng cộng</td><td style="padding:10px 0;text-align:right;color:#5c1a2b;font-weight:bold">${esc(formatVND(a.total))}</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;font-family:Arial,sans-serif;font-size:14px">
${row("Sản phẩm", esc(`${summary.productName} · ${summary.variantValue}`))}
${row("Người đặt", esc(customer.fullName))}
${row("Điện thoại", esc(customer.phone))}
${row("Địa chỉ nhận", esc(address))}
${when ? row("Thời gian giao", esc(when)) : ""}
${customer.cardMessage ? row("Lời nhắn", esc(customer.cardMessage)) : ""}
${customer.note ? row("Ghi chú", esc(customer.note)) : ""}
</table>
<p style="margin:28px 0 0;font-family:Arial,sans-serif;font-size:13px;line-height:1.7;color:#7a6a66">Cần hỗ trợ? Gọi 0889 618 590 hoặc trả lời email này. Bạn có thể tra cứu đơn bằng mã đơn trên trang Order của MADE TO BLOOM.</p>
</td></tr>
<tr><td style="padding:18px;text-align:center;font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;color:#9a6b5b;background:#f6efe9">BLOOM YOUR FEELINGS</td></tr>
</table></td></tr></table></body></html>`;
}

/**
 * Sends the order confirmation email through Brevo's transactional API.
 * Needs BREVO_API_KEY (server secret). Until it is set this reports
 * "not_configured" so the UI never claims an email was sent.
 */
export async function sendOrderConfirmation(args: ConfirmationArgs): Promise<EmailStatus> {
  const apiKey = process.env["BREVO_API_KEY"];
  if (!apiKey) return "not_configured";
  const senderEmail = process.env["BREVO_SENDER_EMAIL"] || DEFAULT_SENDER;

  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: SHOP_NAME, email: senderEmail },
      to: [{ email: args.customer.email, name: args.customer.fullName }],
      bcc: [{ email: senderEmail, name: `${SHOP_NAME} (bản sao đơn)` }],
      replyTo: { email: senderEmail, name: SHOP_NAME },
      subject: `Xác nhận đơn hàng ${args.orderCode} · ${SHOP_NAME}`,
      htmlContent: buildHtml(args),
    }),
  });
  if (!response.ok) {
    console.error("Brevo send failed", response.status);
    return "failed";
  }
  return "sent";
}
