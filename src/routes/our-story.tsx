import { Link, createFileRoute } from "@tanstack/react-router";

import heroBloom from "@/assets/hero-bloom.webp";
import storyImg from "@/assets/story.webp";
import { Reveal, useParallax } from "@/components/brand/Reveal";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";

export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title: "OUR STORY — MADE TO BLOOM" },
      { name: "description", content: "Câu chuyện hình thành MADE TO BLOOM và ý tưởng lưu giữ cảm xúc qua những món quà hoa." },
      { property: "og:title", content: "OUR STORY — MADE TO BLOOM" },
      { property: "og:description", content: "Câu chuyện hình thành MADE TO BLOOM và ý tưởng lưu giữ cảm xúc qua những món quà hoa." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OurStory,
});

const CHAPTERS = [
  {
    no: "I",
    title: "THE BEGINNING",
    body: "Mọi thứ bắt đầu từ một bó hoa gửi muộn. Người sáng lập MADE TO BLOOM từng lỡ một lời cảm ơn dành cho người bà của mình – và nhận ra rằng có những cảm xúc nếu không được gửi đi đúng lúc, sẽ mãi chỉ nằm lại trong lòng.",
  },
  {
    no: "II",
    title: "THE IDEA",
    body: "Từ đó, chúng tôi muốn tạo ra những món quà hoa không chỉ đẹp trong vài ngày, mà còn lưu giữ được cảm xúc rất lâu sau đó. Một tấm thiệp hoa ép khô, một bông hoa trong hộp mica trong suốt, một mã QR mở ra giọng nói của người gửi.",
  },
  {
    no: "III",
    title: "THE PROMISE",
    body: "Mỗi sản phẩm đều được chọn hoa, cắm và đóng gói bằng tay. Chúng tôi không bán thật nhiều mẫu mã – chúng tôi chọn làm thật kỹ từng mẫu, để món quà bạn gửi đi luôn xứng đáng với cảm xúc bạn đặt vào đó.",
  },
];

function OurStory() {
  const parallax = useParallax(0.1);
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-[1440px] px-6 pb-20 pt-40 md:px-10">
          <p className="eyebrow animate-rise text-coral">OUR STORY</p>
          <h1 className="display-xl animate-rise mt-8 max-w-5xl text-burgundy" style={{ animationDelay: "150ms" }}>
            Một cảm xúc, <em>nở thành</em> một món quà.
          </h1>
        </section>

        <section className="relative h-[70vh] overflow-hidden">
          <div ref={parallax} className="absolute -inset-y-24 inset-x-0">
            <img src={storyImg} alt="Bàn tay người thợ hoa đang buộc nơ cho nhành hồng" className="h-full w-full object-cover" />
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-28 md:py-40">
          <Reveal>
            <p className="font-display text-3xl italic leading-snug text-burgundy md:text-4xl">
              “Chúng tôi tin rằng ai cũng có những điều muốn nói. Hoa chỉ giúp những điều ấy được nói ra một cách dịu dàng hơn.”
            </p>
            <p className="eyebrow mt-8 text-muted-foreground">— Người sáng lập MADE TO BLOOM</p>
          </Reveal>

          <div className="mt-24 space-y-20">
            {CHAPTERS.map((c, i) => (
              <Reveal key={c.no} delay={i * 80} className="grid gap-6 border-t border-border pt-10 md:grid-cols-[120px_220px_1fr]">
                <span className="font-display text-5xl italic text-coral">{c.no}</span>
                <h2 className="eyebrow pt-3 text-burgundy">{c.title}</h2>
                <p className="prose-bloom">{c.body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="surface-atelier">
          <div className="mx-auto grid max-w-[1440px] items-center gap-16 px-6 py-28 md:px-10 lg:grid-cols-2">
            <Reveal>
              <img src={heroBloom} alt="Hoa hồng, mẫu đơn và mao lương" loading="lazy" className="aspect-[4/5] w-full object-cover shadow-soft" />
            </Reveal>
            <Reveal delay={150}>
              <p className="eyebrow text-coral">WHAT WE VALUE</p>
              <h2 className="display-lg mt-6 text-burgundy">Giá trị chúng tôi gìn giữ</h2>
              <ul className="mt-12 space-y-8">
                {[
                  ["Chân thành", "Mỗi món quà là một cảm xúc thật, không phô trương, không khuôn mẫu."],
                  ["Tinh tế", "Chọn lọc từng loại hoa, từng chất liệu và từng chi tiết đóng gói."],
                  ["Lưu giữ", "Giúp kỷ niệm ở lại lâu hơn, qua thiệp hoa, hộp mica và QR Memory."],
                ].map(([t, d]) => (
                  <li key={t} className="border-l border-coral pl-6">
                    <p className="font-display text-2xl text-burgundy">{t}</p>
                    <p className="mt-2 leading-7 text-muted-foreground">{d}</p>
                  </li>
                ))}
              </ul>
              <Link to="/collection" className="btn-bloom mt-12">
                EXPLORE COLLECTION
              </Link>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
