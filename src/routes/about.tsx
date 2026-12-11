import { Link, createFileRoute } from "@tanstack/react-router";

import { AboutHandbook } from "@/components/about/AboutHandbook";
import { Reveal } from "@/components/brand/Reveal";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "ABOUT US — MADE TO BLOOM" },
      { name: "description", content: "Sổ tay MADE TO BLOOM: giới thiệu thương hiệu, hướng dẫn QR MEMORY, chăm sóc hoa sáp, giao hàng, bảo hành và cá nhân hóa quà tặng." },
      { property: "og:title", content: "ABOUT US — MADE TO BLOOM" },
      { property: "og:description", content: "Sổ tay MADE TO BLOOM: giới thiệu thương hiệu, hướng dẫn QR MEMORY, chăm sóc hoa sáp, giao hàng, bảo hành và cá nhân hóa quà tặng." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <>
      <SiteHeader />
      <main>
        <AboutHandbook />

        <section className="mx-auto max-w-3xl px-6 py-28 text-center md:py-36">
          <Reveal>
            <p className="eyebrow text-olive">WITH LOVE</p>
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
