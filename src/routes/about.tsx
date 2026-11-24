import { Link, createFileRoute } from "@tanstack/react-router";

import aboutImg from "@/assets/about.webp";
import { Reveal } from "@/components/brand/Reveal";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "ABOUT US — MADE TO BLOOM" },
      { name: "description", content: "Về MADE TO BLOOM: định hướng, thông điệp và cách chúng tôi chăm chút từng món quà hoa." },
      { property: "og:title", content: "ABOUT US — MADE TO BLOOM" },
      { property: "og:description", content: "Về MADE TO BLOOM: định hướng, thông điệp và cách chúng tôi chăm chút từng món quà hoa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const PILLARS = [
  { k: "01", t: "VISION", d: "Trở thành thương hiệu hoa quà tặng được nhớ đến bởi cảm xúc, không chỉ bởi vẻ đẹp – nơi mỗi người tìm thấy cách riêng để nói lời yêu thương." },
  { k: "02", t: "MISSION", d: "Thiết kế những món quà hoa tinh gọn, có chủ đích và lưu giữ được kỷ niệm, để người gửi yên tâm và người nhận thấy mình được trân trọng." },
  { k: "03", t: "MESSAGE", d: "Đừng để cảm xúc chỉ nằm lại trong lòng. Hãy để nó nở rộ – BLOOM YOUR FEELINGS." },
];

function About() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-[1440px] gap-14 px-6 pb-24 pt-40 md:px-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow animate-rise text-coral">ABOUT US</p>
            <h1 className="display-xl animate-rise mt-8 text-burgundy" style={{ animationDelay: "150ms" }}>
              Xưởng hoa <em>của</em> cảm xúc.
            </h1>
          </div>
          <p className="prose-bloom animate-rise max-w-lg" style={{ animationDelay: "300ms" }}>
            MADE TO BLOOM là một xưởng hoa nhỏ tại Sài Gòn. Chúng tôi làm việc với số lượng vừa đủ để có thể
            chăm chút từng đơn hàng – từ chọn hoa buổi sớm, phối màu, cắm và đóng gói, cho đến khi món quà
            được trao tận tay người nhận.
          </p>
        </section>

        <Reveal className="px-6 md:px-10">
          <img src={aboutImg} alt="Xưởng hoa với những bình hoa và hộp mica trong suốt" className="mx-auto aspect-[16/8] w-full max-w-[1440px] object-cover" />
        </Reveal>

        <section className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
          <div className="grid gap-12 md:grid-cols-3">
            {PILLARS.map((p, i) => (
              <Reveal key={p.k} delay={i * 120} className="border-t border-burgundy pt-8">
                <span className="font-display text-xl italic text-coral">{p.k}</span>
                <h2 className="eyebrow mt-6 text-burgundy">{p.t}</h2>
                <p className="mt-6 leading-8 text-muted-foreground">{p.d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="surface-atelier">
          <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-24 md:grid-cols-4 md:px-10">
            {[
              ["5", "loại hoa cho dòng SINGLE BLOOM"],
              ["3", "kiểu bao bì mica trong suốt"],
              ["100%", "hoa được cắm và đóng gói bằng tay"],
              ["1", "lời nhắn riêng trên mỗi món quà"],
            ].map(([n, d], i) => (
              <Reveal key={d} delay={i * 100}>
                <p className="display-lg text-burgundy">{n}</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-6 py-28 text-center md:py-36">
          <Reveal>
            <p className="eyebrow text-coral">WITH LOVE</p>
            <h2 className="display-lg mt-6 text-burgundy">Cảm ơn bạn đã ghé thăm khu vườn của chúng tôi.</h2>
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              <Link to="/collection" className="btn-line">EXPLORE COLLECTION</Link>
              <Link to="/shop" search={{ line: undefined }} className="btn-bloom">SHOP NOW</Link>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
