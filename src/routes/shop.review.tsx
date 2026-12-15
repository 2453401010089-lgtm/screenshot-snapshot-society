import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { ProductPortrait } from "@/components/shop/ProductPortrait";
import { OrderLines } from "@/components/shop/OrderLines";
import { LINES, QR_MEMORY_PRICE, computeOrder, formatVND } from "@/lib/catalog";
import { useOrder } from "@/lib/order-store";

export const Route = createFileRoute("/shop/review")({
  head: () => ({
    meta: [
      { title: "PRODUCT REVIEW — MADE TO BLOOM" },
      { name: "description", content: "Xác nhận sản phẩm, bao bì, dịch vụ đi kèm và tổng tiền trước khi đặt hàng." },
      { property: "og:title", content: "PRODUCT REVIEW — MADE TO BLOOM" },
      { property: "og:description", content: "Xác nhận sản phẩm, bao bì, dịch vụ đi kèm và tổng tiền trước khi đặt hàng." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReviewStep,
});

function ReviewStep() {
  const { selection } = useOrder();
  const summary = computeOrder(selection);
  const services = [
    selection.withMessage ? `Viết lời nhắn lên ${selection.line === "card" ? "thiệp" : "hộp hoặc thiệp"} (miễn phí)` : null,
    selection.qrMemory ? `QR Memory (+${formatVND(QR_MEMORY_PRICE)})` : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-10 md:px-10 lg:grid-cols-2 lg:gap-20 lg:py-14">
      <div className="lg:sticky lg:top-36 lg:self-start">
        <ProductPortrait image={summary.image} title={`${summary.productName} – ${summary.variantValue}`} label={summary.productName} />
      </div>

      <div>
        <p className="eyebrow text-olive">STEP 02 · PRODUCT REVIEW</p>
        <h1 className="display-lg mt-4 text-burgundy">{summary.productName}</h1>
        <p className="mt-4 font-display text-xl italic text-muted-foreground">{LINES[selection.line].tagline}</p>

        <dl className="mt-10 grid grid-cols-[140px_1fr] gap-y-5 border-t border-border pt-8 text-sm">
          <dt className="text-muted-foreground">{summary.variantLabel}</dt>
          <dd className="text-ink">{summary.variantValue}</dd>
          <dt className="text-muted-foreground">Kiểu bao bì</dt>
          <dd className="text-ink">{summary.packagingLabel ?? "Không áp dụng (thiệp hoa)"}</dd>
          <dt className="text-muted-foreground">Dịch vụ đi kèm</dt>
          <dd className="text-ink">{services.length ? services.join(", ") : "Không có"}</dd>
        </dl>

        <div className="mt-10">
          <p className="eyebrow mb-4 text-burgundy">PRICE DETAILS</p>
          <OrderLines summary={summary} />
        </div>

        <div className="mt-12 flex flex-col-reverse gap-4 sm:flex-row sm:justify-between">
          <Link to="/shop" search={{ line: selection.line }} className="btn-line">
            <ArrowLeft className="h-4 w-4" /> EDIT SELECTION
          </Link>
          <Link to="/shop/information" className="btn-bloom">
            CONTINUE <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
