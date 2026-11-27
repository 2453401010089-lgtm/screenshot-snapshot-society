import type { OrderSummary } from "@/lib/catalog";
import { formatVND } from "@/lib/catalog";

export function OrderLines({ summary, shippingFee, subtotal = summary.total }: { summary: OrderSummary; shippingFee?: number | null; subtotal?: number }) {
  const includeShipping = shippingFee !== undefined;
  return (
    <div>
      <ul className="divide-y divide-border border-y border-border">
        {summary.items.map((it) => (
          <li key={it.label} className="flex items-start justify-between gap-6 py-4">
            <div>
              <p className="text-sm text-ink">{it.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">{it.detail}</p>
            </div>
            <p className="shrink-0 text-sm text-ink">{formatVND(it.price)}</p>
          </li>
        ))}
      </ul>
      {includeShipping && <dl className="space-y-3 border-b border-border py-5 text-sm">
        <div className="flex justify-between gap-4"><dt className="eyebrow text-muted-foreground">SUBTOTAL</dt><dd>{formatVND(subtotal)}</dd></div>
        <div className="flex justify-between gap-4"><dt className="eyebrow text-muted-foreground">SHIPPING FEE</dt><dd data-testid="shipping-fee">{shippingFee === null ? "Chưa xác định" : shippingFee === 0 ? "FREE SHIPPING" : formatVND(shippingFee ?? 0)}</dd></div>
      </dl>}
      <div className="flex items-baseline justify-between pt-6">
        <p className="eyebrow text-muted-foreground">TOTAL</p>
        <p className="font-display text-3xl text-burgundy sm:text-4xl" data-testid="order-total">
          {shippingFee === null ? "Chưa xác định" : formatVND(subtotal + (shippingFee ?? 0))}
        </p>
      </div>
    </div>
  );
}
