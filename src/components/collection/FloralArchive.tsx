import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import openingMobile from "@/assets/collection/archive-opening-m.webp.asset.json";
import opening from "@/assets/collection/archive-opening.webp.asset.json";
import { ARTWORKS, type Artwork } from "@/lib/floral-archive";

import { ArtworkDialog } from "./ArtworkDialog";
import { BotanicalRoom, CardRoom, SalonRoom } from "./Rooms";

const STOPS = [
  { anchor: "the-archive", room: "archive", label: "THE ARCHIVE" },
  { anchor: "bloom-card", room: "card", label: "BLOOM CARD" },
  { anchor: "single-bloom", room: "single", label: "SINGLE BLOOM" },
  { anchor: "signature-bloom", room: "signature", label: "SIGNATURE BLOOM" },
] as const;

function goTo(anchor: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(anchor)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/** THE FLORAL ARCHIVE: one continuous page, an opening and three exhibition rooms. */
export function FloralArchive() {
  const root = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState<string>("archive");
  const [index, setIndex] = useState<number | null>(null);

  const open = useCallback((art: Artwork) => setIndex(ARTWORKS.findIndex((a) => a.id === art.id)), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const targets = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (typeof IntersectionObserver === "undefined") {
      targets.forEach((t) => t.setAttribute("data-in", "true"));
      return;
    }
    // Pieces arrive once, when they come into view; nothing keeps moving after that.
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-in", "true");
          reveal.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    targets.forEach((t) => reveal.observe(t));
    // The room crossing the middle of the screen is the one the room guide marks.
    const rooms = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const room = (entry.target as HTMLElement).dataset["room"];
          if (entry.isIntersecting && room) setActive(room);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    el.querySelectorAll("[data-room]").forEach((s) => rooms.observe(s));
    return () => {
      reveal.disconnect();
      rooms.disconnect();
    };
  }, []);

  return (
    <div ref={root} className="fa" data-active={active}>
      <nav className="fa-nav" aria-label="Exhibition rooms">
        {STOPS.map((stop, i) => (
          <a
            key={stop.anchor}
            href={`#${stop.anchor}`}
            aria-current={active === stop.room ? "true" : undefined}
            onClick={(event) => {
              event.preventDefault();
              goTo(stop.anchor);
            }}
          >
            <i aria-hidden="true">{String(i).padStart(2, "0")}</i>
            <span>{stop.label}</span>
          </a>
        ))}
      </nav>

      <section id="the-archive" className="fa-opening" data-room="archive" aria-labelledby="fa-title">
        <picture className="fa-opening-art">
          <source media="(max-width: 767px), (max-aspect-ratio: 4/5)" srcSet={openingMobile.url} />
          <img src={opening.url} alt="" fetchPriority="high" decoding="async" />
        </picture>
        <div className="fa-opening-text">
          <p className="fa-brand">MADE TO BLOOM</p>
          <h1 id="fa-title">
            <span>THE</span> <span>FLORAL</span> <span>ARCHIVE</span>
          </h1>
          <p className="fa-count">
            45 ARTWORKS <span aria-hidden="true">·</span> 3 EXHIBITION ROOMS
          </p>
          <p className="fa-quote">“Mỗi đóa hoa lưu giữ một cảm xúc. Hãy khám phá câu chuyện phía sau chúng.”</p>
          <button type="button" className="fa-scroll" onClick={() => goTo("bloom-card")}>
            SCROLL TO EXPLORE
            <span aria-hidden="true" />
          </button>
        </div>
      </section>

      <CardRoom onOpen={open} />
      <BotanicalRoom onOpen={open} />
      <SalonRoom onOpen={open} />

      <section className="fa-finale" aria-label="Exhibition closing">
        <img src={opening.url} alt="" loading="lazy" decoding="async" aria-hidden="true" />
        <p data-reveal>EVERY FLOWER HAS A STORY.</p>
        <span aria-hidden="true" data-reveal style={{ "--i": 3 } as CSSProperties} />
        <p data-reveal style={{ "--i": 6 } as CSSProperties}>
          EVERY STORY DESERVES TO BE FELT.
        </p>
      </section>

      <ArtworkDialog index={index} onChange={setIndex} />
    </div>
  );
}
