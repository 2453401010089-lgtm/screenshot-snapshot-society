import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, QrCode, PenLine } from "lucide-react";
import { useEffect, useRef } from "react";

import {
  CARD_DESIGNS,
  CARD_ORDER,
  FLOWERS,
  FLOWER_ORDER,
  LINES,
  LINE_ORDER,
  PACKAGING,
  PACKAGING_ORDER,
  PACKAGING_PRICES,
  QR_MEMORY_PRICE,
  SIGNATURES,
  SIGNATURE_ORDER,
  computeOrder,
  getSignatureDesign,
  formatVND,
  isLineId,
  type LineId,
} from "@/lib/catalog";
import { useOrder } from "@/lib/order-store";
import { ProductPortrait } from "@/components/shop/ProductPortrait";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/shop/")({
  validateSearch: (s: Record<string, unknown>): { line?: LineId | undefined } =>
    isLineId(s["line"]) ? { line: s["line"] } : {},
  head: () => ({
    meta: [
      { title: "SHOP — MADE TO BLOOM" },
      { name: "description", content: "Chọn dòng sản phẩm, loại hoa và kiểu bao bì cho món quà của bạn tại MADE TO BLOOM." },
      { property: "og:title", content: "SHOP — MADE TO BLOOM" },
      { property: "og:description", content: "Chọn dòng sản phẩm, loại hoa và kiểu bao bì cho món quà của bạn tại MADE TO BLOOM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SelectStep,
});

function SelectStep() {
  const { line: lineParam } = Route.useSearch();
  const navigate = useNavigate({ from: "/shop/" });
  const { selection, updateSelection, hydrated } = useOrder();
  const applied = useRef(false);

  // A line chosen from a link (e.g. SHOP BLOOM CARD) wins once storage has loaded.
  useEffect(() => {
    if (!hydrated || applied.current) return;
    applied.current = true;
    if (lineParam && lineParam !== selection.line) updateSelection({ line: lineParam });
  }, [hydrated, lineParam, selection.line, updateSelection]);

  const summary = computeOrder(selection);
  const line = selection.line;

  const chooseLine = (id: LineId) => {
    updateSelection({ line: id });
    navigate({ search: { line: id }, replace: true, resetScroll: false });
  };

  return (
    <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-10 md:px-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-14">
      {/* Visual */}
      <div className="lg:sticky lg:top-36 lg:self-start">
        <ProductPortrait image={summary.image} title={`${summary.productName} – ${summary.variantValue}`} label={summary.productName} />
        <div className="mt-6 flex items-center justify-between gap-4 border-b border-border pb-5">
          <p className="font-display text-xl text-primary">{summary.variantValue}</p>
          <p className="shrink-0 text-sm text-muted-foreground">{formatVND(summary.total)}</p>
        </div>
      </div>

      {/* Options */}
      <div>
        <p className="eyebrow text-olive">STEP 01 · SELECT</p>
        <h1 className="font-display mt-4 text-3xl leading-tight text-burgundy md:text-4xl">CURATE YOUR BLOOM</h1>

        <div className="mt-10 grid grid-cols-3 border border-border" role="tablist" aria-label="Product line">
          {LINE_ORDER.map((id) => (
            <Button variant="ghost"
              key={id}
              type="button"
              role="tab"
              aria-selected={line === id}
              onClick={() => chooseLine(id)}
              className={cn(
                "h-auto rounded-none whitespace-normal px-2 py-4 text-[0.6rem] font-medium tracking-[0.22em] transition-all duration-500 md:text-[0.68rem]",
                line === id ? "bg-burgundy text-ivory" : "bg-card text-ink hover:bg-dusty-soft",
              )}
            >
              {LINES[id].name}
            </Button>
          ))}
        </div>
        <p className="mt-5 text-sm leading-7 text-muted-foreground">{LINES[line].description}</p>

        {line === "card" && (
          <OptionGroup title="DESIGN" hint="15 mẫu thiệp hoàn chỉnh · Màu thiệp giữ theo ảnh">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {CARD_ORDER.map((id) => (
                <ImageTile
                  key={id}
                  active={selection.cardDesign === id}
                  onClick={() => updateSelection({ cardDesign: id })}
                  image={CARD_DESIGNS[id].image}
                  title={CARD_DESIGNS[id].name}
                />
              ))}
            </div>
            <p className="mt-4 font-display text-lg italic text-burgundy">{CARD_DESIGNS[selection.cardDesign].mood}</p>
          </OptionGroup>
        )}

        {line === "single" && (
          <OptionGroup title="FLOWER" hint="Mỗi sản phẩm chỉ có một loại hoa">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {FLOWER_ORDER.map((id) => (
                <ImageTile
                  key={id}
                  active={selection.flower === id}
                  onClick={() => updateSelection({ flower: id })}
                  image={FLOWERS[id].images[selection.packaging]}
                  title={FLOWERS[id].name}
                  subtitle={FLOWERS[id].vi}
                />
              ))}
            </div>
            <p className="mt-4 font-display text-lg italic text-burgundy">{FLOWERS[selection.flower].meaning}</p>
          </OptionGroup>
        )}

        {line === "signature" && (
          <OptionGroup title="SIGNATURE DESIGN" hint="Mẫu hoa phối sẵn do MADE TO BLOOM thiết kế">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {SIGNATURE_ORDER.map((id) => (
                <ImageTile
                  key={id}
                  active={selection.signature === id}
                  onClick={() => updateSelection({ signature: id })}
                  image={SIGNATURES[id].images[selection.packaging]}
                  title={getSignatureDesign(id, selection.packaging).name}
                />
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{getSignatureDesign(selection.signature, selection.packaging).notes}</p>
            <p className="mt-1 font-display text-lg italic text-burgundy">{getSignatureDesign(selection.signature, selection.packaging).mood}</p>
          </OptionGroup>
        )}

        {line !== "card" && (
          <OptionGroup title="PACKAGING" hint="Bao bì mica trong suốt">
            <div className="grid gap-3 sm:grid-cols-3">
              {PACKAGING_ORDER.map((p) => (
                <Button variant="ghost"
                  key={p}
                  type="button"
                  data-active={selection.packaging === p}
                  aria-pressed={selection.packaging === p}
                  onClick={() => updateSelection({ packaging: p })}
                  className="option-tile h-auto block whitespace-normal p-5 text-left"
                >
                  <p className="text-sm font-medium text-ink">{PACKAGING[p].label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{PACKAGING[p].note}</p>
                  <p className="font-display mt-4 text-lg text-burgundy">{formatVND(PACKAGING_PRICES[line][p])}</p>
                  {selection.packaging === p && <Check className="absolute right-4 top-4 h-4 w-4 text-burgundy" />}
                </Button>
              ))}
            </div>
          </OptionGroup>
        )}

        <OptionGroup title="ADD-ONS" hint="Dịch vụ đi kèm">
          <div className="grid gap-3 sm:grid-cols-2">
            <ServiceToggle
              active={selection.withMessage}
              onClick={() => updateSelection({ withMessage: !selection.withMessage })}
              icon={<PenLine className="h-5 w-5" />}
              title={line === "card" ? "Viết lời nhắn lên thiệp" : "Viết lời nhắn lên hộp hoặc thiệp"}
              desc={
                line === "card"
                  ? "Lời nhắn được viết lên tấm thiệp riêng của Bloom Card. Bạn nhập nội dung ở bước thông tin."
                  : "Viết trực tiếp lên hộp/túi, hoặc viết riêng ra một tấm thiệp nhỏ đi kèm. Bạn nhập nội dung ở bước thông tin."
              }
              price="MIỄN PHÍ"
            />
            <ServiceToggle
              active={selection.qrMemory}
              onClick={() => updateSelection({ qrMemory: !selection.qrMemory })}
              icon={<QrCode className="h-5 w-5" />}
              title="QR Memory"
              desc="Mã QR dẫn đến video kỷ niệm hoặc lời nhắn thoại."
              price={`+${formatVND(QR_MEMORY_PRICE)}`}
            />
          </div>
        </OptionGroup>

        <div className="sticky bottom-0 z-20 -mx-5 mt-12 border-t border-border bg-background/95 px-5 py-5 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
          <div className="flex items-center justify-between gap-6">
            <div>
              <p className="eyebrow text-[0.6rem] text-muted-foreground">TOTAL</p>
              <p className="font-display text-3xl text-burgundy md:text-4xl" aria-live="polite" data-testid="live-total">
                {formatVND(summary.total)}
              </p>
            </div>
            <Link to="/shop/review" className="btn-bloom">
              CONTINUE <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function OptionGroup({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-border pb-3">
        <h2 className="eyebrow text-burgundy">{title}</h2>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      {children}
    </section>
  );
}

function ImageTile({
  active,
  onClick,
  image,
  title,
  subtitle,
}: {
  active: boolean;
  onClick: () => void;
  image: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <Button variant="ghost" type="button" aria-label={subtitle ? `${title} ${subtitle}` : title} data-active={active} aria-pressed={active} onClick={onClick} className="option-tile product-tile p-2 text-left">
      <div className="aspect-[4/5] overflow-hidden rounded-sm bg-card">
        <img src={image} alt={title} loading="lazy" className="h-full w-full object-contain" />
      </div>
      <p className="mt-3 text-xs font-medium leading-5 text-ink">{title}</p>
      {subtitle && <p className="text-[0.7rem] text-muted-foreground">{subtitle}</p>}
    </Button>
  );
}

function ServiceToggle({
  active,
  onClick,
  icon,
  title,
  desc,
  price,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  desc: string;
  price: string;
}) {
  return (
    <Button variant="ghost" type="button" data-active={active} aria-pressed={active} onClick={onClick} className="option-tile h-auto whitespace-normal flex gap-4 p-5 text-left">
      <span className={cn("mt-0.5", active ? "text-burgundy" : "text-muted-foreground")}>{icon}</span>
      <span className="flex-1">
        <span className="block text-sm font-medium text-ink">{title}</span>
        <span className="mt-1 block text-xs leading-5 text-muted-foreground">{desc}</span>
        <span className="mt-3 block text-sm text-burgundy">{price}</span>
      </span>
      <span
        className={cn(
          "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border transition-colors",
          active ? "border-burgundy bg-burgundy text-ivory" : "border-input",
        )}
      >
        {active && <Check className="h-3 w-3" />}
      </span>
    </Button>
  );
}
