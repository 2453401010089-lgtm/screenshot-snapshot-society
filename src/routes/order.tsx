import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Search } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { formatVND } from "@/lib/catalog";
import { formatDateVi, formatDistanceKm } from "@/lib/delivery";
import { lookupOrder, type OrderRecord } from "@/lib/order.functions";

const searchSchema = z.object({
  code: z.string().optional(),
  token: z.string().optional(),
});

export const Route = createFileRoute("/order")({
  validateSearch: (search) => searchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "VIEW MY ORDER — MADE TO BLOOM" },
      { name: "description", content: "Tra cứu thông tin đơn hàng tại MADE TO BLOOM bằng mã đơn và số điện thoại hoặc email." },
      { property: "og:title", content: "VIEW MY ORDER — MADE TO BLOOM" },
      { property: "og:description", content: "Tra cứu thông tin đơn hàng tại MADE TO BLOOM bằng mã đơn và số điện thoại hoặc email." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OrderLookupPage,
});

function OrderLookupPage() {
  const { code, token } = Route.useSearch();
  const findOrder = useServerFn(lookupOrder);

  const [orderCode, setOrderCode] = useState(code ?? "");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!code || !token) return;
    let active = true;
    setLoading(true);
    setError(null);
    findOrder({ data: { orderCode: code, token } })
      .then((res) => {
        if (!active) return;
        if (res.ok) setOrder(res.order);
        else setError(res.error);
      })
      .catch(() => {
        if (active) setError("Không thể tra cứu đơn hàng lúc này. Vui lòng thử lại.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [code, token, findOrder]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!orderCode.trim() || !contact.trim()) {
      setError("Vui lòng nhập đầy đủ mã đơn hàng và số điện thoại hoặc email đã dùng khi đặt.");
      return;
    }
    setLoading(true);
    try {
      const res = await findOrder({
        data: { orderCode: orderCode.trim(), contact: contact.trim() },
      });
      if (res.ok) setOrder(res.order);
      else {
        setOrder(null);
        setError(res.error);
      }
    } catch {
      setError("Không thể tra cứu đơn hàng lúc này. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-10">
      <p className="eyebrow text-burgundy">VIEW MY ORDER</p>
      <h1 className="display-lg mt-4 text-burgundy">Tra cứu đơn hàng</h1>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">
        Nhập mã đơn hàng cùng số điện thoại hoặc email bạn đã dùng khi đặt hàng để xem chi tiết đơn.
      </p>

      <form onSubmit={onSubmit} className="mt-8 grid gap-6 border border-border bg-card p-6 sm:grid-cols-2">
        <div>
          <label htmlFor="lookupCode" className="eyebrow block text-[0.62rem] text-muted-foreground">
            Mã đơn hàng *
          </label>
          <input
            id="lookupCode"
            type="text"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="MTB-261202-XXXXX"
            className="field-bloom"
          />
        </div>
        <div>
          <label htmlFor="lookupContact" className="eyebrow block text-[0.62rem] text-muted-foreground">
            Số điện thoại hoặc Email *
          </label>
          <input
            id="lookupContact"
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="0912 345 678 hoặc email@example.com"
            className="field-bloom"
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={loading} className="btn-bloom h-auto rounded-none">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> ĐANG TRA CỨU
              </>
            ) : (
              <>
                <Search className="h-4 w-4" /> TRA CỨU ĐƠN HÀNG
              </>
            )}
          </Button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-6 border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {order && (
        <div className="mt-8 space-y-6 border border-border bg-card p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
            <div>
              <p className="eyebrow text-muted-foreground">MÃ ĐƠN HÀNG</p>
              <p className="font-display mt-1 text-2xl text-burgundy">{order.orderCode}</p>
            </div>
            <span className="border border-burgundy/40 px-3 py-1 text-xs uppercase tracking-wider text-burgundy">
              {order.status === "pending" ? "Đã tiếp nhận" : order.status}
            </span>
          </div>

          <dl className="grid gap-y-3 text-sm sm:grid-cols-[170px_1fr]">
            <dt className="text-muted-foreground">Sản phẩm</dt>
            <dd className="text-ink">
              {order.productLine.toUpperCase()} · {order.productVariant}
              {order.packaging ? ` (${order.packaging})` : ""}
            </dd>
            <dt className="text-muted-foreground">Người nhận</dt>
            <dd className="text-ink">{order.customerName}</dd>
            <dt className="text-muted-foreground">Số điện thoại</dt>
            <dd className="text-ink">{order.customerPhone}</dd>
            <dt className="text-muted-foreground">Email</dt>
            <dd className="text-ink">{order.customerEmail}</dd>
            <dt className="text-muted-foreground">Địa chỉ giao hoa</dt>
            <dd className="text-ink">
              {order.deliveryAddress}
              {order.addressDetail ? ` (${order.addressDetail})` : ""}
            </dd>
            <dt className="text-muted-foreground">Thời gian giao</dt>
            <dd className="text-ink">
              {formatDateVi(order.deliveryDate)} · {order.deliveryTime} (giờ Việt Nam)
            </dd>
            <dt className="text-muted-foreground">Khoảng cách đường chim bay</dt>
            <dd className="text-ink">{formatDistanceKm(order.distanceKm)}</dd>
            {order.cardMessage && (
              <>
                <dt className="text-muted-foreground">PERSONAL MESSAGE</dt>
                <dd className="text-ink">“{order.cardMessage}”</dd>
              </>
            )}
            {order.qrMemory && (
              <>
                <dt className="text-muted-foreground">QR MEMORY</dt>
                <dd className="break-all text-ink">{order.qrLink || "Gửi nội dung sau"}</dd>
              </>
            )}
            {order.note && (
              <>
                <dt className="text-muted-foreground">Ghi chú</dt>
                <dd className="text-ink">{order.note}</dd>
              </>
            )}
          </dl>

          <div className="border-t border-border pt-4 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-muted-foreground">Tạm tính (Subtotal)</span>
              <span>{formatVND(order.subtotal)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted-foreground">Phí giao hàng (Shipping Fee)</span>
              <span>{formatVND(order.shippingFee)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-border pt-2 font-medium text-burgundy">
              <span>Tổng cộng (Total)</span>
              <span>{formatVND(order.total)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10 flex gap-4">
        <Link to="/" className="btn-line">BACK TO HOME</Link>
        <Link to="/shop" search={{ line: undefined }} className="btn-bloom">SHOP NOW</Link>
      </div>
    </div>
  );
}