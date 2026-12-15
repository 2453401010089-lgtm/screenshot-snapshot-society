import { createFileRoute } from "@tanstack/react-router";

import { AboutHandbook } from "@/components/about/AboutHandbook";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "ABOUT US — MADE TO BLOOM" },
      {
        name: "description",
        content:
          "Sổ tay MADE TO BLOOM: giới thiệu thương hiệu, hướng dẫn QR MEMORY, chăm sóc hoa sáp, giao hàng, bảo hành và cá nhân hóa quà tặng.",
      },
      { property: "og:title", content: "ABOUT US — MADE TO BLOOM" },
      {
        property: "og:description",
        content:
          "Sổ tay MADE TO BLOOM: giới thiệu thương hiệu, hướng dẫn QR MEMORY, chăm sóc hoa sáp, giao hàng, bảo hành và cá nhân hóa quà tặng.",
      },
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
      </main>
      <SiteFooter />
    </>
  );
}
