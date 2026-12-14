import { useCallback, useEffect, useRef, useState } from "react";

import { ARTWORKS, type Artwork } from "@/lib/floral-archive";

import { ArtworkDialog } from "./ArtworkDialog";
import { CardGarden } from "./CardGarden";
import { PourRoom } from "./PourRoom";
import { RoundRoom } from "./RoundRoom";
import { RectRoom } from "./RectRoom";
import { CampaignRoom } from "./Rooms";

const STOPS = [
  { anchor: "bloom-card", room: "card", label: "BLOOM CARD" },
  { anchor: "single-bloom", room: "single", label: "SINGLE BLOOM" },
  { anchor: "signature-bloom", room: "signature", label: "SIGNATURE BLOOM" },
] as const;

function goTo(anchor: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(anchor)
    ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/** THE FLORAL ARCHIVE: one continuous page, three exhibition rooms. */
export function FloralArchive() {
  const root = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState<string>("card");
  const [index, setIndex] = useState<number | null>(null);

  const open = useCallback(
    (art: Artwork) => setIndex(ARTWORKS.findIndex((a) => a.id === art.id)),
    [],
  );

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
            <i aria-hidden="true">{String(i + 1).padStart(2, "0")}</i>
            <span>{stop.label}</span>
          </a>
        ))}
      </nav>

      <CardGarden onOpen={open} />
      <PourRoom onOpen={open} />
      <RectRoom onOpen={open} />
      <RoundRoom onOpen={open} />
      <CampaignRoom onOpen={open} />

      <ArtworkDialog index={index} onChange={setIndex} />
    </div>
  );
}
