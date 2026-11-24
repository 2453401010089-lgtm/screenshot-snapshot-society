import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/brand/Reveal";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";
import {
  CARD_DESIGNS,
  CARD_ORDER,
  CARD_PRICE,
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
  formatVND,
  type LineId,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/collection")({
  head: () => ({
    meta: [
      { title: "COLLECTION — MADE TO BLOOM" },
      { name: "description", content: "Ba dòng sản phẩm của MADE TO BLOOM: BLOOM CARD, SINGLE BLOOM và SIGNATURE BLOOM." },
      { property: "og:title", content: "COLLECTION — MADE TO BLOOM" },
      { property: "og:description", content: "Ba dòng sản phẩm của MADE TO BLOOM: BLOOM CARD, SINGLE BLOOM và SIGNATURE BLOOM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Collection,
});

function Collection() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-[1440px] px-6 pb-16 pt-40 md:px-10">
          <p className="eyebrow animate-rise text-coral">COLLECTION</p>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <h1 className="display-xl animate-rise text-burgundy" style={{ animationDelay: "150ms" }}>
              Ba cách <em>để nở</em> rộ.
            </h1>
            <p className="prose-bloom animate-rise max-w-md" style={{ animationDelay: "300ms" }}>
              Từ một tấm thiệp hoa ép khô, một bông hoa đơn lẻ đến những bản phối mang dấu ấn riêng – hãy chọn
              cách phù hợp nhất với cảm xúc bạn muốn gửi đi.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1440px] gap-6 px-6 pb-28 md:grid-cols-3 md:px-10">
          {LINE_ORDER.map((id, i) => (
            <Reveal key={id} delay={i * 120}>
              <LineCard id={id} />
            </Reveal>
          ))}
        </section>

        <CardDetail />
        <SingleDetail />
        <SignatureDetail />

        <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-10">
          <Reveal className="grid gap-10 border-y border-border py-14 md:grid-cols-[1fr_1fr_1fr] md:items-center">
            <p className="eyebrow text-coral">ADD-ONS</p>
            <div>
              <p className="font-display text-2xl text-burgundy">Viết lời nhắn trên thiệp</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">Nhập nội dung bạn muốn gửi – miễn phí cho mọi đơn hàng.</p>
            </div>
            <div>
              <p className="font-display text-2xl text-burgundy">QR Memory · +{formatVND(QR_MEMORY_PRICE)}</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Mã QR dẫn đến video kỷ niệm hoặc lời nhắn thoại của bạn.
              </p>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function LineCard({ id }: { id: LineId }) {
  const l = LINES[id];
  return (
    <div className="group relative aspect-[3/4.3] overflow-hidden bg-card">
      <img src={l.cover} alt={l.name} loading="lazy" className="img-zoom absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-burgundy-deep/85 via-burgundy-deep/10 to-transparent transition-opacity duration-700 group-hover:from-burgundy-deep/95" />
      <div className="absolute inset-x-0 bottom-0 p-8 text-ivory">
        <p className="eyebrow text-dusty">Từ {formatVND(l.fromPrice)}</p>
        <h2 className="display-md mt-3">{l.name}</h2>
        <div className="grid grid-rows-[0fr] transition-all duration-700 group-hover:grid-rows-[1fr] group-focus-within:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <p className="mt-4 text-sm leading-7 text-ivory/80">{l.tagline}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`#${id}`} className="btn-glass !px-5 !py-3">DISCOVER</a>
          <Link to="/shop" search={{ line: id }} className="btn-glass !px-5 !py-3">SHOP NOW</Link>
        </div>
      </div>
    </div>
  );
}

function DetailShell({
  id,
  index,
  reverse,
  image,
  children,
}: {
  id: LineId;
  index: number;
  reverse?: boolean;
  image: string;
  children: React.ReactNode;
}) {
  const l = LINES[id];
  return (
    <section id={id} className={cn("scroll-mt-24", index % 2 === 1 && "surface-atelier")}>
      <div className="mx-auto grid max-w-[1440px] items-center gap-14 px-6 py-24 md:px-10 md:py-32 lg:grid-cols-2 lg:gap-24">
        <Reveal className={cn(reverse && "lg:order-2")}>
          <div className="group aspect-[4/5] overflow-hidden">
            <img src={image} alt={l.name} loading="lazy" className="img-zoom h-full w-full object-cover" />
          </div>
        </Reveal>
        <Reveal delay={150}>
          <span className="font-display text-2xl italic text-coral">0{index + 1}</span>
          <h2 className="display-lg mt-4 text-burgundy">{l.name}</h2>
          <p className="prose-bloom mt-6 max-w-lg">{l.description}</p>
          {children}
          <Link to="/shop" search={{ line: id }} className="btn-bloom mt-12">
            SHOP {l.name} <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function CardDetail() {
  return (
    <DetailShell id="card" index={0} image={CARD_DESIGNS["velvet-letter"].image}>
      <p className="font-display mt-8 text-3xl text-burgundy">{formatVND(CARD_PRICE)}</p>
      <div className="mt-8 grid grid-cols-4 gap-3">
        {CARD_ORDER.map((c) => (
          <figure key={c}>
            <img src={CARD_DESIGNS[c].image} alt={CARD_DESIGNS[c].name} loading="lazy" className="aspect-[3/4] w-full object-cover" />
            <figcaption className="mt-2 text-[10px] tracking-[0.2em] text-muted-foreground">{CARD_DESIGNS[c].name}</figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">Chỉ chọn theo mẫu có sẵn, không tuỳ chỉnh loại hoa hay cách sắp xếp.</p>
    </DetailShell>
  );
}

function PriceTable({ line }: { line: "single" | "signature" }) {
  return (
    <ul className="mt-8 divide-y divide-border border-y border-border">
      {PACKAGING_ORDER.map((p) => (
        <li key={p} className="flex items-center justify-between py-4">
          <span className="text-ink">{PACKAGING[p].label}</span>
          <span className="font-display text-xl text-burgundy">{formatVND(PACKAGING_PRICES[line][p])}</span>
        </li>
      ))}
    </ul>
  );
}

function SingleDetail() {
  return (
    <DetailShell id="single" index={1} reverse image={FLOWERS.hydrangea.images.round}>
      <div className="mt-8 flex flex-wrap gap-2">
        {FLOWER_ORDER.map((f) => (
          <span key={f} className="border border-border px-4 py-2 text-xs tracking-[0.18em] text-ink">
            {FLOWERS[f].name} <span className="text-muted-foreground">· {FLOWERS[f].vi}</span>
          </span>
        ))}
      </div>
      <PriceTable line="single" />
    </DetailShell>
  );
}

function SignatureDetail() {
  return (
    <DetailShell id="signature" index={2} image={SIGNATURES["coral-reverie"].images.round}>
      <ul className="mt-8 space-y-3">
        {SIGNATURE_ORDER.map((s) => (
          <li key={s} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
            <span className="font-display text-xl text-burgundy">{SIGNATURES[s].name}</span>
            <span className="text-sm text-muted-foreground">{SIGNATURES[s].notes}</span>
          </li>
        ))}
      </ul>
      <PriceTable line="signature" />
    </DetailShell>
  );
}
