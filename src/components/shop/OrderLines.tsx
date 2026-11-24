import type { OrderSummary } from "@/lib/catalog";
import { formatVND } from "@/lib/catalog";

export function OrderLines({ summary }: { summary: OrderSummary }) {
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
      <div className="flex items-baseline justify-between pt-6">
        <p className="eyebrow text-muted-foreground">TOTAL</p>
        <p className="font-display text-4xl text-burgundy" data-testid="order-total">
          {formatVND(summary.total)}
        </p>
      </div>
    </div>
  );
}
