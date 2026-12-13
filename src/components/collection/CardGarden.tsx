import { useEffect, useRef, type CSSProperties } from "react";

import { CARD_ARTWORKS, type Artwork } from "@/lib/floral-archive";

const files = import.meta.glob("@/assets/collection/cards/*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;
/** Cut-out pictures 01–15, in the same order as the cards. */
const CUTOUTS = Object.keys(files)
  .sort()
  .map((key) => files[key] ?? "");

/** Where each card floats at the start: screen fractions from the centre, then depth. */
const FLOAT: readonly (readonly [number, number, number])[] = [
  [-0.3, -0.12, -150],
  [0.29, 0.14, -320],
  [0.04, -0.24, -600],
  [-0.14, 0.24, -780],
  [0.36, -0.2, -960],
  [-0.38, 0.18, -1100],
  [0.12, 0.2, -1280],
  [-0.22, -0.24, -1450],
  [0.24, -0.04, -1650],
  [-0.06, 0.06, -1900],
  [-0.4, -0.06, -2050],
  [0.4, 0.22, -2200],
  [0.16, -0.27, -2400],
  [-0.24, 0.1, -2600],
  [0.02, 0.27, -2800],
];

/** Soft, out-of-focus cards far behind: left %, top %, width in vw. */
const BACKDROP: readonly (readonly [number, number, number])[] = [
  [3, 14, 8],
  [17, 42, 6],
  [30, 12, 7],
  [43, 30, 5],
  [57, 10, 6],
  [69, 40, 7],
  [83, 16, 6],
  [93, 46, 8],
  [8, 76, 7],
  [24, 66, 5],
  [37, 84, 6],
  [50, 62, 7],
  [63, 80, 5],
  [76, 68, 6],
  [89, 82, 7],
  [49, 46, 4],
  [13, 26, 4],
  [74, 14, 4],
];

const P = 1000; // the perspective of the stage
const TRAVEL = 4400; // how far the camera walks into the garden
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** BLOOM CARD: the visitor flies through the fifteen cards, then steps back to see them all. */
export function CardGarden({ onOpen }: { onOpen: (art: Artwork) => void }) {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const items = Array.from(section.querySelectorAll<HTMLElement>(".cg-item"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let shown = -1;

    const tick = (now: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const rect = section.getBoundingClientRect();
      const target = reduce ? 1 : clamp(-rect.top / Math.max(1, rect.height - 3.4 * h));
      shown = shown < 0 ? target : shown + (target - shown) * 0.14;
      const walk = clamp(shown / 0.6) * TRAVEL; // stands still once the cards start to line up
      const gather = smooth(clamp((shown - 0.6) / 0.15));

      const narrow = w < 768;
      const cols = narrow ? 3 : 5;
      const rows = Math.ceil(items.length / cols);
      const top = narrow ? 180 : 170; // header, room guide and title
      const pad = 56; // breathing room under the last row
      const cell = Math.min((w * (narrow ? 0.96 : 0.86)) / cols, (h - top - pad) / rows);
      const float = narrow ? Math.min(w * 0.5, 240) : Math.min(w * 0.22, h * 0.4);

      items.forEach((item, i) => {
        const [fx, fy, fz] = FLOAT[i % FLOAT.length] ?? [0, 0, 0];
        // A card that passes the camera comes back from far away, so the garden never empties.
        const z = ((fz + walk + 2900) % 3100) - 2700;
        const depth = (P - fz) / P; // keeps far cards spread across the screen at first
        const sway = reduce ? 0 : Math.sin(now / 1500 + i * 1.7);
        const gx = ((i % cols) - (cols - 1) / 2) * cell;
        const gy = (Math.floor(i / cols) - (rows - 1) / 2) * cell + (top - pad) / 2;
        const x = mix(fx * w * depth * (narrow ? 0.85 : 1), gx, gather);
        const y = mix(fy * h * depth + sway * 10, gy + sway * 3, gather);
        const passing = 1 - clamp((z - 150) / 250);
        const far = clamp((z + 2700) / 600) * (0.55 + 0.45 * clamp((z + 2000) / 1500));
        const opacity = mix(passing * far, 1, gather);
        const size = mix(float, cell * 0.92, gather);
        item.style.width = `${size}px`;
        item.style.height = `${size}px`;
        item.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
        item.style.transform = `translate3d(${x}px, ${y}px, ${mix(z, 0, gather)}px) rotate(${mix(fx * 16, 0, gather) + sway * 1.5}deg)`;
        item.style.opacity = String(opacity);
        item.style.visibility = opacity < 0.03 ? "hidden" : "visible";
      });
      section.style.setProperty("--gather", String(gather));
      section.style.setProperty("--walk", String(walk / TRAVEL));
      section.style.setProperty("--start", String(1 - clamp(shown / 0.12)));
      frame = requestAnimationFrame(tick);
    };

    // Only animate while the garden is on screen.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting) frame = requestAnimationFrame(tick);
    });
    io.observe(section);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={root} id="bloom-card" className="cg" data-room="card" aria-labelledby="cg-title">
      <div className="cg-stage">
        <div className="cg-light" aria-hidden="true" />
        <div className="cg-dust" aria-hidden="true">
          {Array.from({ length: 96 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 61.8034) % 100}%`,
                top: `${(i * 38.83 + (i % 7) * 5) % 100}%`,
                width: 2 + (i % 5) * 1.6,
                height: 2 + (i % 5) * 1.6,
                animationDelay: `${-(i % 9) * 0.7}s`,
              }}
            />
          ))}
        </div>
        <div className="cg-back" aria-hidden="true">
          {BACKDROP.map(([left, top, width], i) => (
            <img
              key={i}
              src={CUTOUTS[(i * 4 + 2) % CUTOUTS.length]}
              alt=""
              decoding="async"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                width: `max(${width}vw, ${width * 6}px)`,
                rotate: `${((i * 23) % 30) - 15}deg`,
                animationDelay: `${-i * 0.9}s`,
              }}
            />
          ))}
        </div>
        <h1 id="cg-title" className="cg-title">
          Bloom Card <span>· 15 lá thư</span>
        </h1>
        <ul className="cg-world">
          {CARD_ARTWORKS.map((art, i) => (
            <li key={art.id} className="cg-item" style={{ opacity: 0 } as CSSProperties}>
              <button type="button" onClick={() => onOpen(art)} aria-label={art.name}>
                <img src={CUTOUTS[i] || art.image} alt="" decoding="async" />
                <span>{art.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="cg-hint" aria-hidden="true">
          Cuộn để bước vào khu vườn ↓
        </p>
      </div>
    </section>
  );
}
