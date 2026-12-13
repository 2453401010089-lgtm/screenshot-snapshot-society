import { useEffect, useRef, useState, type CSSProperties } from "react";

import can from "@/assets/collection/pour/can.webp";
import roomBag from "@/assets/collection/pour/room-bag.webp";
import { BOTANICAL_ZONES, type Artwork } from "@/lib/floral-archive";
import type { FlowerId } from "@/lib/catalog";

const files = import.meta.glob("@/assets/collection/pour/f*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;
const FLOWER_URLS = Object.keys(files)
  .sort()
  .map((key) => files[key] ?? "");

/** Where each bag stands in the 1672 × 941 photograph: left, top, width, height. Listed in lighting order. */
const SPOTS: readonly { flower: FlowerId; box: readonly [number, number, number, number] }[] = [
  { flower: "rose", box: [425, 440, 325, 280] },
  { flower: "lily", box: [695, 250, 290, 255] },
  { flower: "hydrangea", box: [850, 70, 315, 265] },
  { flower: "tulip", box: [950, 440, 320, 255] },
  { flower: "sunflower", box: [710, 640, 295, 275] },
];
const IW = 1672;
const IH = 941;
const TITLE = ["SINGLE", "BLOOM"];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const span = (q: number, a: number, b: number) => smooth(clamp((q - a) / (b - a)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Steady pseudo-random so the pour looks the same scrolling down and back up. */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

interface Bloom {
  img: number;
  x: number;
  y: number;
  size: number;
  start: number;
  spin: number;
}

/** SINGLE BLOOM: a watering can pours the flowers and the title, then the flowers part onto the room. */
export function PourRoom({ onOpen }: { onOpen: (art: Artwork) => void }) {
  const root = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inRoom, setInRoom] = useState(false);
  const [lit, setLit] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const artworks = BOTANICAL_ZONES[0]?.artworks ?? [];

  // The spotlights switch on one after another once the room is uncovered.
  useEffect(() => {
    if (!inRoom) {
      setLit(0);
      return;
    }
    const timers = [1, 2, 3, 4, 5, 6].map((n) => window.setTimeout(() => setLit(n), n * 380));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [inRoom]);

  useEffect(() => {
    const section = root.current;
    const canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    if (!section || !canvas || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const letters = Array.from(section.querySelectorAll<HTMLElement>(".pr-title i"));
    const images = FLOWER_URLS.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    let blooms: Bloom[] = [];
    let w = 0;
    let h = 0;
    let last = -1;
    let frame = 0;
    let shown = -1;

    const layout = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const ratio = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      // A jittered grid of blooms that, once landed, covers the whole screen from the bottom up.
      const cols = w < 768 ? 6 : 13;
      const cell = w / cols;
      const rows = Math.ceil(h / (cell * 0.9)) + 1;
      blooms = Array.from({ length: cols * rows }, (_, n) => {
        const col = n % cols;
        const row = Math.floor(n / cols);
        const up = row / Math.max(1, rows - 1); // 0 = top row
        return {
          img: Math.floor(rand(n + 3) * images.length),
          x: (col + 0.5 + (rand(n) - 0.5) * 0.7) * cell,
          y: (row + (rand(n + 1) - 0.5) * 0.6) * (h / Math.max(1, rows - 1)),
          size: cell * (1.75 + rand(n + 2) * 0.7),
          start: 0.13 + (1 - up) * 0.19 + rand(n + 4) * 0.025,
          spin: (rand(n + 5) - 0.5) * 2.4,
        };
      }).sort((a, b) => a.start - b.start);
      last = -1;
    };

    const draw = (q: number) => {
      const size = Math.min(w * (w < 768 ? 0.62 : 0.36), h * 0.55);
      const cx = w * (w < 768 ? 0.68 : 0.76);
      const cy = h * 0.3;
      const tilt = span(q, 0.07, 0.15);
      // Tip of the spout once the can is tilted.
      const sx = cx - size * 0.253;
      const sy = cy + size * 0.277;
      const enter = span(q, 0, 0.08);
      const part = span(q, 0.5, 0.63);

      section.style.setProperty("--dim", String(span(q, 0.01, 0.1) * 0.6));
      section.style.setProperty("--can-x", `${cx - size / 2 + (1 - enter) * w * 0.5}px`);
      section.style.setProperty("--can-y", `${cy - size / 2 - part * h}px`);
      section.style.setProperty("--can-size", `${size}px`);
      section.style.setProperty("--tilt", `${-40 * tilt}deg`);
      section.style.setProperty("--room", String(span(q, 0.36, 0.43)));
      section.style.setProperty("--hint", String(1 - span(q, 0.02, 0.08)));

      g.clearRect(0, 0, w, h);
      blooms.forEach((b, i) => {
        const t = clamp((q - b.start) / 0.1);
        if (t <= 0) return;
        const e = smooth(t);
        const mx = mix(sx, b.x, 0.45);
        const my = Math.min(sy, b.y) - h * 0.12;
        let x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mx + e * e * b.x;
        let y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * my + e * e * b.y;
        const side = b.x < w / 2 ? -1 : 1;
        x += side * part * w * (0.62 + rand(i) * 0.3);
        y += part * (rand(i + 9) - 0.3) * h * 0.25;
        const img = images[b.img];
        if (!img?.complete || !img.naturalWidth || x < -b.size || x > w + b.size) return;
        const s = b.size * mix(0.25, 1, e);
        const k = s / Math.max(img.naturalWidth, img.naturalHeight);
        g.save();
        g.translate(x, y);
        g.rotate(b.spin * (1 - e) * 3 + b.spin * 0.35 + side * part * 1.4);
        g.drawImage(
          img,
          (-img.naturalWidth * k) / 2,
          (-img.naturalHeight * k) / 2,
          img.naturalWidth * k,
          img.naturalHeight * k,
        );
        g.restore();
      });

      // Title: letters ride the stream, gather in the middle, then move up out of the way.
      const lift = span(q, 0.52, 0.64);
      letters.forEach((el, i) => {
        const t = clamp((q - 0.16 - i * 0.012) / 0.1);
        const settle = span(q, 0.37 + i * 0.004, 0.46 + i * 0.004);
        const hx = el.offsetLeft + el.offsetWidth / 2;
        const hy = el.offsetTop + el.offsetHeight / 2;
        const looseX = w * (0.12 + rand(i + 20) * 0.7);
        const looseY = h * (0.3 + rand(i + 40) * 0.45);
        const e = smooth(t);
        const fx = mix(mix(sx, looseX, e), hx, settle);
        const fy = mix(mix(sy, looseY, e) - Math.sin(e * Math.PI) * h * 0.1, hy, settle);
        const rot = (rand(i + 7) - 0.5) * 90 * (1 - settle);
        el.style.transform = `translate(${fx - hx}px, ${fy - hy}px) rotate(${rot}deg) scale(${mix(0.3, 1, e)})`;
        el.style.opacity = String(clamp(t * 4));
      });
      section.style.setProperty("--lift", String(lift));
    };

    const tick = () => {
      const rect = section.getBoundingClientRect();
      const target = reduce ? 1 : clamp(-rect.top / Math.max(1, rect.height - h));
      shown = shown < 0 || reduce ? target : shown + (target - shown) * 0.14;
      if (Math.abs(shown - target) < 0.0004) shown = target;
      // Redraw only when the scroll position has actually moved.
      if (Math.abs(shown - last) > 0.0003) {
        last = shown;
        draw(shown);
        setInRoom(shown > 0.6);
      }
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting) {
        last = -1;
        frame = requestAnimationFrame(tick);
      }
    });
    const onResize = () => layout();
    layout();
    io.observe(section);
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const pct = (i: number) => {
    const [x, y, bw, bh] = SPOTS[i]?.box ?? [0, 0, 0, 0];
    return { cx: ((x + bw / 2) / IW) * 100, cy: ((y + bh / 2) / IH) * 100, x, y, bw, bh };
  };
  // Darkness with a hole cut for every lamp that is on (or only for the hovered bag).
  const holes = (hover !== null ? [hover] : SPOTS.map((_, i) => i).slice(0, lit)).map((i) => {
    const s = pct(i);
    return `radial-gradient(ellipse ${(s.bw / IW) * 72}% ${(s.bh / IH) * 78}% at ${s.cx}% ${s.cy}%, transparent 55%, #000 100%)`;
  });
  const dark = hover !== null ? 0.62 : lit >= 6 ? 0 : 0.72;
  const focus = hover !== null ? pct(hover) : null;
  const label =
    focus && hover !== null
      ? artworks.find((a) => a.pick.flower === SPOTS[hover]?.flower)
      : undefined;

  return (
    <section
      ref={root}
      className="pr"
      data-room="single"
      data-in={inRoom}
      aria-labelledby="pr-title"
    >
      <span id="single-bloom" className="pr-anchor" />
      <div className="pr-stage">
        <div className="pr-dim" />

        <div className="pr-room">
          <div
            className="pr-frame"
            style={{
              transformOrigin: focus ? `${focus.cx}% ${focus.cy}%` : "50% 55%",
              scale: focus ? "1.07" : "1",
            }}
          >
            <img
              className="pr-photo"
              src={roomBag}
              alt="Năm túi mica có quai cắm hoa trưng bày trên bục đá"
            />
            <div
              className="pr-dark"
              style={
                {
                  opacity: dark,
                  maskImage: holes.join(",") || "none",
                  maskComposite: "intersect",
                } as CSSProperties
              }
            />
            {SPOTS.map((spot, i) => {
              const art = artworks.find((a) => a.pick.flower === spot.flower);
              const s = pct(i);
              if (!art) return null;
              return (
                <button
                  key={spot.flower}
                  type="button"
                  className="pr-spot"
                  aria-label={art.name}
                  style={{
                    left: `${(s.x / IW) * 100}%`,
                    top: `${(s.y / IH) * 100}%`,
                    width: `${(s.bw / IW) * 100}%`,
                    height: `${(s.bh / IH) * 100}%`,
                  }}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  onClick={() => onOpen(art)}
                />
              );
            })}
            {focus && label && (
              <p
                className="pr-tag"
                style={{ left: `${focus.cx}%`, top: `${((focus.y + focus.bh) / IH) * 100}%` }}
              >
                {label.name}
              </p>
            )}
          </div>
          <div className="pr-caption">
            <h3>
              <span>Túi mica có quai</span>
            </h3>
            <p>Năm loài hoa trong chiếc túi trong suốt, cầm đi là thành quà.</p>
          </div>
          <div className="pr-motes" aria-hidden="true">
            {Array.from({ length: 26 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 61.8034) % 100}%`,
                  top: `${(i * 38.83) % 100}%`,
                  animationDelay: `${-i * 0.6}s`,
                }}
              />
            ))}
          </div>
        </div>

        <canvas ref={canvasRef} className="pr-flowers" aria-hidden="true" />
        <img className="pr-can" src={can} alt="" />
        <h2 id="pr-title" className="pr-title" aria-label="Single Bloom">
          {TITLE.map((word) => (
            <span key={word} aria-hidden="true">
              {Array.from(word).map((ch, i) => (
                <i key={i}>{ch}</i>
              ))}
            </span>
          ))}
        </h2>
        <p className="pr-hint" aria-hidden="true">
          Cuộn để tưới hoa ↓
        </p>
      </div>
    </section>
  );
}
