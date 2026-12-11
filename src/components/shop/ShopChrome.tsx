import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";

import headerFlowers from "@/assets/collection/archive-fg-roses.webp.asset.json";
import { cn } from "@/lib/utils";

const STEPS = [
  { path: "/shop", label: "SELECT" },
  { path: "/shop/review", label: "PRODUCT REVIEW" },
  { path: "/shop/information", label: "CUSTOMER INFORMATION" },
  { path: "/shop/complete", label: "ORDER COMPLETED" },
] as const;

export function stepIndex(pathname: string): number {
  const clean = pathname.replace(/\/$/, "") || "/";
  const i = STEPS.findIndex((s) => s.path === clean);
  return i < 0 ? 0 : i;
}

export function ShopHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = stepIndex(pathname);

  return (
    <header className="shop-header sticky top-0 z-40 border-b border-shop-ivory/25 bg-shop-burgundy text-shop-ivory">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
        <Link to="/" className="eyebrow inline-flex items-center gap-2 text-shop-ivory transition-colors hover:text-shop-ivory/80">
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">BACK TO GARDEN</span>
        </Link>
        <Link to="/" className="text-center">
          <span className="font-display block text-xl tracking-[0.18em] text-shop-ivory md:text-2xl">MADE TO BLOOM</span>
          <span className="eyebrow block text-[0.55rem] text-shop-ivory">THE ATELIER</span>
        </Link>
        <Link to="/collection" className="eyebrow hidden text-shop-ivory transition-colors hover:text-shop-ivory/80 sm:inline">
          COLLECTION
        </Link>
        <span className="w-4 sm:hidden" />
      </div>

      <ol className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-5 pb-4 md:gap-4 md:px-10" aria-label="Order steps">
        {STEPS.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s.path} className="flex shrink-0 items-center gap-2 md:gap-4">
              <span
                aria-current={active ? "step" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 text-[0.6rem] font-medium tracking-[0.25em] transition-colors",
                  "text-shop-ivory",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded-full border text-[0.65rem]",
                    active ? "border-shop-ivory bg-shop-ivory/15 text-shop-ivory" : done ? "border-shop-ivory text-shop-ivory" : "border-shop-ivory/40",
                  )}
                >
                  {done ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <span className={cn(!active && "hidden md:inline")}>{s.label}</span>
              </span>
              {i < STEPS.length - 1 && <span className="h-px w-6 bg-shop-ivory/40 md:w-12" />}
            </li>
          );
        })}
      </ol>
      <img src={headerFlowers.url} alt="" aria-hidden="true" className="shop-header-flowers" />
    </header>
  );
}

export function ShopFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-8 text-xs text-muted-foreground md:flex-row md:justify-between md:px-10">
        <p>Cần hỗ trợ? Gọi 0909 123 456 hoặc email hello@madetobloom.vn</p>
        <p className="eyebrow text-[0.6rem] text-olive">BLOOM YOUR FEELINGS</p>
      </div>
    </footer>
  );
}
