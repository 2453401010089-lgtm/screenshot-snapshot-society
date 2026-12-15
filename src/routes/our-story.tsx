import { createFileRoute } from "@tanstack/react-router";

import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { Keeping } from "@/components/story/Keeping";
import { StoryBook } from "@/components/story/StoryBook";
import { ThreeWays } from "@/components/story/ThreeWays";
import { Touch } from "@/components/story/Touch";
import { WindowStory } from "@/components/story/WindowStory";

const DESCRIPTION =
  "Câu chuyện của MADE TO BLOOM: hoa sáp có hương thơm, thiệp hoa thủ công và nghệ thuật lưu giữ cảm xúc lâu hơn một khoảnh khắc.";

export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title: "OUR STORY — MADE TO BLOOM" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "OUR STORY — MADE TO BLOOM" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OurStory,
});

function OurStory() {
  return (
    <>
      <SiteHeader />
      <main>
        <WindowStory />
        <ThreeWays />
        <Keeping />
        <Touch />
        <StoryBook />
      </main>
      <SiteFooter />
    </>
  );
}
