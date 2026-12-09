import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import storyImg from "@/assets/story.webp";
import { GardenIntro } from "@/components/brand/GardenIntro";
import { FallingPetals } from "@/components/brand/Petals";
import { Reveal, useParallax } from "@/components/brand/Reveal";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { FLOWERS, HERO_IMAGE, LINES, LINE_ORDER, SIGNATURES, formatVND, getSignatureDesign } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MADE TO BLOOM — BLOOM YOUR FEELINGS" },
      {
        name: "description",
        content: "Bước vào khu vườn của MADE TO BLOOM – hoa quà tặng nghệ thuật lưu giữ cảm xúc của bạn.",
      },
      { property: "og:title", content: "MADE TO BLOOM — BLOOM YOUR FEELINGS" },
      {
        property: "og:description",
        content: "Bước vào khu vườn của MADE TO BLOOM – hoa quà tặng nghệ thuật lưu giữ cảm xúc của bạn.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const INTRO_KEY = "mtb-entered";
let enteredThisSession = false;

function Home() {
  const [showIntro, setShowIntro] = useState(() => !enteredThisSession);
  const [ready, setReady] = useState(() => enteredThisSession);

  useEffect(() => {
    if (enteredThisSession) return;
    try {
      if (sessionStorage.getItem(INTRO_KEY) === "1") {
        enteredThisSession = true;
        setShowIntro(false);
        setReady(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const finishIntro = () => {
    enteredThisSession = true;
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* ignore */
    }
    setShowIntro(false);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => setReady(true));
  };

  return (
    <>
      {showIntro && <GardenIntro onDone={finishIntro} />}
      <div className={cn("transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
        <SiteHeader />
        <main>
          <Hero ready={ready} />
          <Marquee />
          <Idea />
          <Featured />
          <Lines />
          <Closing />
        </main>
        <SiteFooter />
      </div>
    </>
  );
}

function Hero({ ready }: { ready: boolean }) {
  const parallax = useParallax(0.08);
  const rise = (d: number) => ({
    className: ready ? "animate-rise" : "opacity-0",
    style: { animationDelay: `${d}ms` },
  });
  return (
    <section className="surface-blush relative min-h-screen overflow-hidden pt-28">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-6 pb-20 md:px-10 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div className="relative z-10 order-2 lg:order-1">
          <p {...rise(100)}>
            <span className="eyebrow text-olive">FLORAL GIFTS · SÀI GÒN</span>
          </p>
          <h1 className={cn("display-xl mt-6 text-burgundy", rise(250).className)} style={rise(250).style}>
            Made
            <br />
            to <em className="font-light">Bloom</em>
          </h1>
          <p className={cn("eyebrow mt-8 tracking-[0.5em] text-ink", rise(450).className)} style={rise(450).style}>
            BLOOM YOUR FEELINGS
          </p>
          <p className={cn("prose-bloom mt-8 max-w-md", rise(600).className)} style={rise(600).style}>
            Mỗi món quà hoa là một cảm xúc được gói ghém cẩn thận – để những điều khó nói thành lời
            có thể nở rộ trong tay người bạn thương.
          </p>
          <div className={cn("mt-12 flex flex-wrap gap-4", rise(750).className)} style={rise(750).style}>
            <Link to="/shop" search={{ line: undefined }} className="btn-bloom">
              EXPLORE COLLECTION <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/shop" search={{ line: undefined }} className="btn-line">
              SHOP NOW
            </Link>
          </div>
        </div>

        <div className={cn("relative order-1 lg:order-2", ready ? "animate-fade" : "opacity-0")}>
          <div className="relative mx-auto aspect-[3/4] max-h-[78vh] w-full max-w-xl overflow-hidden shadow-soft">
            <div ref={parallax} className="absolute -inset-y-10 inset-x-0">
              <img src={HERO_IMAGE} alt="Bó hoa hồng đỏ rượu, mẫu đơn và mao lương san hô" className="h-full w-full object-cover" />
            </div>
            <FallingPetals count={8} />
          </div>
          <p className="mt-4 text-right font-display text-sm italic text-muted-foreground">
            Mùa hoa đầu tiên · Bộ sưu tập 2026
          </p>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = Array.from({ length: 8 });
  return (
    <div className="overflow-hidden border-y border-border bg-burgundy py-6 text-ivory" aria-hidden="true">
      <div className="animate-marquee flex w-max gap-14 whitespace-nowrap">
        {[...items, ...items].map((_, i) => (
          <span key={i} className="font-display text-3xl italic md:text-4xl">
            Bloom your feelings <span className="mx-6 text-pistachio">✿</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Idea() {
  const parallax = useParallax(0.1);
  return (
    <section className="mx-auto grid max-w-[1440px] gap-16 px-6 py-28 md:px-10 md:py-40 lg:grid-cols-12">
      <Reveal className="lg:col-span-5">
        <p className="eyebrow text-olive">THE IDEA</p>
        <h2 className="display-lg mt-6 text-burgundy">
          Hoa không chỉ để ngắm,
          <br />
          <em>hoa để nói thay lòng.</em>
        </h2>
      </Reveal>
      <Reveal className="lg:col-span-6 lg:col-start-7" delay={150}>
        <p className="prose-bloom">
          MADE TO BLOOM ra đời từ một suy nghĩ giản dị: có những cảm xúc quá lớn để nói thành lời, nhưng
          lại vừa vặn trong một nhành hoa. Chúng tôi chọn từng bông hoa, từng tấm thiệp và từng chiếc hộp
          mica trong suốt để món quà trở thành một vật lưu giữ kỷ niệm.
        </p>
        <p className="prose-bloom mt-6">
          Với QR Memory, món quà còn mang theo cả giọng nói hay một đoạn video của bạn – để người nhận có
          thể mở lại cảm xúc ấy bất cứ lúc nào.
        </p>
        <Link to="/our-story" className="eyebrow link-underline mt-10 inline-flex items-center gap-3 text-burgundy">
          OUR STORY <ArrowRight className="h-4 w-4" />
        </Link>
        <div className="relative mt-14 aspect-[16/10] overflow-hidden">
          <div ref={parallax} className="absolute -inset-y-12 inset-x-0">
            <img src={storyImg} alt="Bàn tay đang buộc nơ cho một nhành hồng" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Featured() {
  const items = [
    { img: SIGNATURES["velvet-hour"].images.rect, name: getSignatureDesign("velvet-hour", "rect").name, line: "SIGNATURE BLOOM", tall: true },
    { img: FLOWERS.tulip.images.round, name: "TULIP", line: "SINGLE BLOOM", tall: false },
    { img: SIGNATURES["ivory-muse"].images.bag, name: getSignatureDesign("ivory-muse", "bag").name, line: "SIGNATURE BLOOM", tall: false },
    { img: FLOWERS.sunflower.images.bag, name: "SUNFLOWER", line: "SINGLE BLOOM", tall: true },
  ];
  return (
    <section className="surface-atelier py-28 md:py-40">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-olive">FEATURED BLOOMS</p>
            <h2 className="display-lg mt-6 text-burgundy">Những đoá hoa được yêu thích</h2>
          </div>
          <Link to="/collection" className="btn-line self-start md:self-auto">
            VIEW COLLECTION
          </Link>
        </Reveal>

        <div className="mt-16 grid grid-cols-2 gap-4 md:gap-8 lg:grid-cols-4">
          {items.map((it, i) => (
            <Reveal key={it.name} delay={i * 120} className={cn(i % 2 === 1 && "lg:mt-24")}>
              <Link to="/shop" search={{ line: it.line === "SINGLE BLOOM" ? "single" : "signature" }} className="group block">
                <div className="product-portrait">
                  <img src={it.img} alt={it.name} loading="lazy" className="h-full w-full object-contain" />
                </div>
                <p className="eyebrow mt-5 text-muted-foreground">{it.line}</p>
                <p className="font-display mt-2 text-2xl text-burgundy">{it.name}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Lines() {
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
      <Reveal>
        <p className="eyebrow text-olive">THREE WAYS TO BLOOM</p>
      </Reveal>
      <div className="mt-12 divide-y divide-border border-y border-border">
        {LINE_ORDER.map((id, i) => {
          const l = LINES[id];
          return (
            <Reveal key={id} delay={i * 100}>
              <Link
                to="/shop"
                search={{ line: id }}
                className="group grid items-center gap-6 py-10 transition-colors md:grid-cols-[80px_1fr_1.2fr_auto] md:py-12"
              >
                <span className="font-editorial text-2xl text-olive">0{i + 1}</span>
                <span className="display-md text-burgundy transition-transform duration-700 group-hover:translate-x-3">
                  {l.name}
                </span>
                <span className="text-sm leading-7 text-muted-foreground">{l.tagline}</span>
                <span className="eyebrow inline-flex items-center gap-3 text-ink">
                  Từ {formatVND(l.fromPrice)}
                  <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-2" />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="grain relative overflow-hidden bg-burgundy py-32 text-center text-ivory md:py-44">
      <FallingPetals count={14} />
      <Reveal className="relative z-10 mx-auto max-w-3xl px-6">
        <p className="eyebrow text-dusty">BLOOM YOUR FEELINGS</p>
        <h2 className="display-lg mt-8">Hôm nay, bạn muốn gửi đi cảm xúc nào?</h2>
        <p className="mx-auto mt-8 max-w-lg leading-8 text-ivory/75">
          Chọn một đoá hoa, viết vài dòng thương mến – chúng tôi sẽ lo phần còn lại.
        </p>
        <Link to="/shop" search={{ line: undefined }} className="btn-glass mt-12">
          SHOP NOW
        </Link>
      </Reveal>
    </section>
  );
}
