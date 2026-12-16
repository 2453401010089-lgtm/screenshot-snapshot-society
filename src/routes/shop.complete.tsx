import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { FallingPetals } from "@/components/brand/Petals";
import { OrderLines } from "@/components/shop/OrderLines";
import { computeOrder, type OrderSummary } from "@/lib/catalog";
import { emailJsConfigured, sendEmailJsConfirmation } from "@/lib/emailjs-confirmation";
import type { PlacedOrder } from "@/lib/order-schema";
import { formatDateVi, formatDistanceKm } from "@/lib/delivery";
import { useOrder } from "@/lib/order-store";

export const Route = createFileRoute("/shop/complete")({
  head: () => ({
    meta: [
      { title: "ORDER COMPLETED — MADE TO BLOOM" },
      { name: "description", content: "Cảm ơn bạn đã đặt hàng tại MADE TO BLOOM." },
      { property: "og:title", content: "ORDER COMPLETED — MADE TO BLOOM" },
      { property: "og:description", content: "Cảm ơn bạn đã đặt hàng tại MADE TO BLOOM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CompleteStep,
});

function CompleteStep() {
  const { lastOrder, hydrated } = useOrder();

  if (!hydrated) return null;

  if (!lastOrder) {
    return (
      <div className="mx-auto max-w-xl px-6 py-28 text-center">
        <p className="eyebrow text-olive">ORDER COMPLETED</p>
        <h1 className="display-md mt-6 text-burgundy">Chưa có đơn hàng nào được tạo</h1>
        <p className="prose-bloom mt-4">Hãy chọn một món quà hoa trước khi hoàn tất đặt hàng.</p>
        <Link to="/shop" search={{ line: undefined }} className="btn-bloom mt-10">
          SHOP NOW
        </Link>
      </div>
    );
  }

  const summary = computeOrder(lastOrder.selection);
  const { customer } = lastOrder;

  return (
    <div className="relative overflow-hidden">
      <FallingPetals count={18} />
      <div className="relative z-10 mx-auto max-w-4xl px-5 py-14 md:px-10 md:py-20">
        <div className="text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-burgundy bg-burgundy text-ivory">
            <Check className="h-6 w-6" />
          </span>
          <p className="eyebrow mt-8 text-olive">ORDER COMPLETED</p>
          <h1 className="display-lg mt-4 text-burgundy">THANK YOU FOR LETTING US BLOOM.</h1>
          <p className="eyebrow mt-4 text-dusty">A LITTLE PIECE OF BLOOM IS ON ITS WAY TO YOU.</p>
          <p className="prose-bloom mx-auto mt-6 max-w-xl">
            MADE TO BLOOM đã tiếp nhận đơn hàng của bạn. Chúng tôi sẽ sớm liên hệ để xác nhận thời gian giao hoa.
          </p>
          <p className="mt-6 inline-block border border-burgundy/40 bg-card px-6 py-3 font-display text-2xl tracking-[0.12em] text-burgundy">
            {lastOrder.orderCode}
          </p>
        </div>

        <ConfirmationNotice order={lastOrder} summary={summary} />

        <div className="mt-10 grid gap-8 border border-border bg-card p-6 md:grid-cols-[220px_1fr] md:p-10">
          <img src={summary.image} alt={summary.productName} className="aspect-[3/4] w-full object-cover" />
          <div>
            <p className="eyebrow text-burgundy">PRODUCT</p>
            <h2 className="font-display mt-2 text-3xl text-burgundy">{summary.productName}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {summary.variantValue}
              {summary.packagingLabel ? ` · ${summary.packagingLabel}` : ""}
            </p>
            <div className="mt-6">
              <OrderLines summary={summary} subtotal={lastOrder.subtotal ?? summary.total} {...(typeof lastOrder.shippingFee === "number" ? { shippingFee: lastOrder.shippingFee } : {})} />
            </div>
          </div>
        </div>

        <div className="mt-8 border border-border bg-card p-6 md:p-10">
          <p className="eyebrow text-burgundy">CUSTOMER INFORMATION</p>
          <dl className="mt-6 grid gap-y-4 text-sm sm:grid-cols-[160px_1fr]">
            <dt className="text-muted-foreground">Họ và tên</dt>
            <dd className="text-ink">{customer.fullName}</dd>
            <dt className="text-muted-foreground">Số điện thoại</dt>
            <dd className="text-ink">{customer.phone}</dd>
            <dt className="text-muted-foreground">Email</dt>
            <dd className="text-ink">{customer.email}</dd>
            <dt className="text-muted-foreground">Địa chỉ nhận hàng</dt>
            <dd className="text-ink">
              {customer.address}
              {customer.addressDetail ? ` (${customer.addressDetail})` : ""}
            </dd>
            {customer.deliveryDate && <><dt className="text-muted-foreground">Ngày giao hoa</dt><dd className="text-ink">{formatDateVi(customer.deliveryDate)}</dd></>}
            {customer.deliveryTime && <><dt className="text-muted-foreground">Giờ giao hoa</dt><dd className="text-ink">{customer.deliveryTime} (giờ Việt Nam, chờ cửa hàng xác nhận)</dd></>}
            {typeof lastOrder.distanceKm === "number" && <><dt className="text-muted-foreground">Khoảng cách đường thẳng</dt><dd className="text-ink">{formatDistanceKm(lastOrder.distanceKm)}</dd></>}
            {customer.cardMessage && (
              <>
                <dt className="text-muted-foreground">Lời nhắn trên thiệp</dt>
                <dd className="font-display text-lg italic text-burgundy">“{customer.cardMessage}”</dd>
              </>
            )}
            {customer.qrLink && (
              <>
                <dt className="text-muted-foreground">Liên kết QR Memory</dt>
                <dd className="break-all text-ink">{customer.qrLink}</dd>
              </>
            )}
            {customer.note && (
              <>
                <dt className="text-muted-foreground">Ghi chú</dt>
                <dd className="text-ink">{customer.note}</dd>
              </>
            )}
          </dl>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <Link
            to="/order"
            search={{ code: lastOrder.orderCode, token: lastOrder.lookupToken }}
            className="btn-bloom"
          >
            VIEW MY ORDER
          </Link>
          <Link to="/" className="btn-line">BACK TO HOME</Link>
          <Link to="/shop" search={{ line: undefined }} className="btn-line">NEW ORDER</Link>
        </div>
      </div>
    </div>
  );
}

type MailState = "idle" | "sending" | "sent" | "failed";

/** Shows whether the confirmation email went out; falls back to sending it from the browser through EmailJS. */
function ConfirmationNotice({ order, summary }: { order: PlacedOrder; summary: OrderSummary }) {
  const alreadySent = order.emailStatus === "sent";
  const [state, setState] = useState<MailState>(alreadySent ? "sent" : "idle");
  const started = useRef<string | null>(null);

  useEffect(() => {
    if (alreadySent || !emailJsConfigured() || started.current === order.orderCode) return;
    started.current = order.orderCode;
    const key = `mtb-mail-sent:${order.orderCode}`;
    try {
      if (sessionStorage.getItem(key)) {
        setState("sent");
        return;
      }
    } catch {
      /* storage unavailable: just send */
    }
    setState("sending");
    sendEmailJsConfirmation(order, summary)
      .then((ok) => {
        setState(ok ? "sent" : "failed");
        if (ok) {
          try {
            sessionStorage.setItem(key, "1");
          } catch {
            /* ignore */
          }
        }
      })
      .catch(() => setState("failed"));
  }, [alreadySent, order, summary]);

  if (state === "sent") {
    return (
      <p className="mt-8 border border-border bg-card px-5 py-4 text-center text-sm text-ink">
        Email xác nhận đơn hàng đã được gửi tới <strong>{order.customer.email}</strong>. Nếu chưa thấy, bạn
        kiểm tra thêm thư mục Spam nhé.
      </p>
    );
  }
  if (state === "sending") {
    return (
      <p className="mt-8 border border-border bg-card px-5 py-4 text-center text-sm text-ink">
        Đang gửi email xác nhận tới <strong>{order.customer.email}</strong>...
      </p>
    );
  }
  return (
    <div className="mt-8 flex items-start gap-3 border border-olive/40 bg-card px-5 py-4 text-sm text-ink">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-olive" />
      <p>
        Email xác nhận tự động tới <strong>{order.customer.email}</strong> chưa gửi được. Bạn vui lòng lưu lại
        mã đơn <strong>{order.orderCode}</strong> để đối chiếu khi cần.
      </p>
    </div>
  );
}
