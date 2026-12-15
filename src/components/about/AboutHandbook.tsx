import { useEffect, useRef } from "react";

import { AboutCare } from "@/components/about/AboutCare";
import { AboutFinale } from "@/components/about/AboutFinale";
import { AboutOpening } from "@/components/about/AboutOpening";
import { AboutPromise } from "@/components/about/AboutPromise";
import { AboutShip } from "@/components/about/AboutShip";
import { AboutQr } from "@/components/about/AboutQr";
import { AboutTouch } from "@/components/about/AboutTouch";
export function AboutHandbook() {
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-ab]"));
    // Anything already on screen stays visible, so the page never blinks when it becomes interactive.
    for (const item of items) {
      if (item.getBoundingClientRect().top < window.innerHeight) item.dataset["in"] = "";
    }
    el.dataset["ready"] = "";
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset["in"] = "";
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    for (const item of items) io.observe(item);
    return () => io.disconnect();
  }, []);

  return (
    <div className="ab" ref={root}>
      {/* 01 — The opening: a box of flowers, woken up by light while three phrases are read */}
      <AboutOpening />
      {/* 01 — The digital memory instruction board */}
      <AboutQr />

      {/* 02 — Botanical care chart */}
      <AboutCare />

      {/* 03 — The journey of a bloom */}
      <AboutShip />

      {/* 04 — Warranty & product commitment */}
      <AboutPromise />

      {/* 05 — Personalization guide */}
      <AboutTouch />

      {/* Closing */}
      <AboutFinale />
    </div>
  );
}
