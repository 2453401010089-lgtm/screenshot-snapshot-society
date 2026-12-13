import { createFileRoute } from "@tanstack/react-router";

import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { FloralArchive } from "@/components/collection/FloralArchive";

export const Route = createFileRoute("/collection")({
  head: () => ({
    meta: [
      { title: "COLLECTION — MADE TO BLOOM" },
      { name: "description", content: "THE FLORAL ARCHIVE: triển lãm 45 tác phẩm hoa của MADE TO BLOOM trong ba phòng BLOOM CARD, SINGLE BLOOM và SIGNATURE BLOOM." },
      { property: "og:title", content: "COLLECTION — MADE TO BLOOM" },
      { property: "og:description", content: "THE FLORAL ARCHIVE: triển lãm 45 tác phẩm hoa của MADE TO BLOOM trong ba phòng BLOOM CARD, SINGLE BLOOM và SIGNATURE BLOOM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Collection,
});

function Collection() {
  return (
    <>
      <SiteHeader tone="dark" />
      <main>
        <FloralArchive />
      </main>
      <SiteFooter />
    </>
  );
}
