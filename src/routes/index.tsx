import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GardenIntro } from "@/components/brand/GardenIntro";
import { GardenHome } from "@/components/home/GardenHome";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MADE TO BLOOM — BLOOM YOUR FEELINGS" },
      {
        name: "description",
        content:
          "Bước vào khu vườn của MADE TO BLOOM – hoa quà tặng nghệ thuật lưu giữ cảm xúc của bạn.",
      },
      { property: "og:title", content: "MADE TO BLOOM — BLOOM YOUR FEELINGS" },
      {
        property: "og:description",
        content:
          "Bước vào khu vườn của MADE TO BLOOM – hoa quà tặng nghệ thuật lưu giữ cảm xúc của bạn.",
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
        <SiteHeader tone="dark" />
        <main>
          <GardenHome entered={ready} />
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
