import { useEffect, useRef, useState, type CSSProperties } from "react";

import can from "@/assets/collection/pour/can.webp";
import roomBag from "@/assets/collection/pour/room-bag.webp";
import roomEmpty from "@/assets/collection/pour/room-empty.webp";
import type { FlowerId } from "@/lib/catalog";
import { BOTANICAL_ZONES, type Artwork } from "@/lib/floral-archive";

/** Where each bag stands in the 1672 × 941 photograph: left, top, width, height. Listed in watering order. */
const SPOTS: readonly { flower: FlowerId; box: readonly [number, number, number, number] }[] = [
  { flower: "rose", box: [420, 390, 330, 325] },
  { flower: "lily", box: [690, 210, 310, 295] },
  { flower: "hydrangea", box: [815, 25, 355, 320] },
  { flower: "tulip", box: [945, 390, 325, 310] },
  { flower: "sunflower", box: [700, 575, 310, 345] },
];
const IW = 1672;
const IH = 941;
const TITLE = ["SINGLE", "BLOOM"];
/** The watering: when the first bag starts, and how long each one takes. */
const FIRST = 0.16;
const EACH = 0.11;
const DONE = FIRST + EACH * SPOTS.length + 0.04;
const PETALS = ["#f4c6cc", "#fbe3d6", "#fff6ea", "#eaa9b4", "#f7d9a8"];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const span = (q: number, a: number, b: number) => smooth(clamp((q - a) / (b - a)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rand = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const pct = (i: number) => {
  const [x, y, w, h] = SPOTS[i]?.box ?? [0, 0, 0, 0];
  return {
    left: (x / IW) * 100,
    top: (y / IH) * 100,
    width: (w / IW) * 100,
    height: (h / IH) * 100,
    cx: ((x + w / 2) / IW) * 100,
    cy: ((y + h / 2) / IH) * 100,
  };
};

/** SINGLE BLOOM: a watering can waters the bare stones and the five bags grow onto them. */
export function PourRoom({ onOpen }: { onOpen: (art: Artwork) => void }) {
  const root = useRef<HTMLElement | null>(null);
  const [inRoom, setInRoom] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const artworks = BOTANICAL_ZONES[0]?.artworks ?? [];

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".pr-stage");
    const frameEl = section?.querySelector<HTMLElement>(".pr-frame");
    const grown = section?.querySelector<HTMLElement>(".pr-grown");
    const title = section?.querySelector<HTMLElement>(".pr-title");
    const canvas = section?.querySelector("canvas");
    const g = canvas?.getContext("2d");
    if (!section || !stage || !frameEl || !grown || !title || !canvas || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const letters = Array.from(title.querySelectorAll<HTMLElement>("i"));

    let w = 0;
    let h = 0;
    let frameW = 0;
    let frameH = 0;
    let narrow = false;
    let raf = 0;
    let shown = -1;
    let last = -1;
    // Where the spout is and where the water is heading, in stage pixels.
    let spout = { x: 0, y: 0 };
    let aim = { x: 0, y: 0 };
    let flow = 0;

    const layout = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      narrow = w < 768;
      // The whole photograph is visible below the header: nothing is cut off the top.
      frameW = narrow ? w * 1.7 : Math.min(w, (h * IW) / IH);
      frameH = (frameW * IH) / IW;
      const ratio = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      section.style.setProperty("--fw", `${frameW}px`);
      last = -1;
    };

    /** Move everything to where this point of the scroll says it should be. */
    const place = (q: number) => {
      // The next room only pushes this one aside once this room is finished; if a fast scroll left it
      // pushed while we are back at the start, put it straight.
      if (q < 0.5 && stage.style.translate) stage.style.translate = "";
      const restTop = narrow ? Math.max(0, h - frameH - h * 0.08) : h - frameH;
      const frameTop = mix(restTop + h * 0.42, restTop, span(q, 0, 0.16));
      const frameLeft = narrow ? w / 2 - frameW * 0.507 : (w - frameW) / 2;
      section.style.setProperty("--fx", `${frameLeft}px`);
      section.style.setProperty("--fy", `${frameTop}px`);
      section.style.setProperty("--feather", `${Math.min(frameTop, frameH * 0.1)}px`);
      section.style.setProperty("--night", String(1 - span(q, 0.02, 0.2)));
      section.style.setProperty("--hint", String(1 - span(q, 0.08, 0.14)));

      // Each bag grows upward from its stone as the water reaches it.
      const masks: string[] = [];
      SPOTS.forEach((spot, i) => {
        const k = span(q, FIRST + i * EACH + 0.025, FIRST + i * EACH + 0.125);
        if (k <= 0) return;
        const [x, y, bw, bh] = spot.box;
        masks.push(
          `radial-gradient(ellipse ${((bw * 0.82 * k) / IW) * frameW}px ${((bh * 1.5 * k) / IH) * frameH}px at ${((x + bw / 2) / IW) * 100}% ${((y + bh) / IH) * 100}%, #000 68%, transparent 100%)`,
        );
      });
      const mask = masks.join(",") || "linear-gradient(transparent, transparent)";
      grown.style.setProperty("mask-image", mask);
      grown.style.setProperty("-webkit-mask-image", mask);
      section.style.setProperty("--full", String(span(q, DONE - 0.04, DONE + 0.03)));

      // The can stays up on the right, over empty wall, and leaves when the work is done.
      const size = narrow ? Math.min(w * 0.5, h * 0.26) : Math.min(w * 0.25, h * 0.4);
      const enter = span(q, 0, 0.11);
      const leave = span(q, DONE, DONE + 0.1);
      const cx =
        (narrow ? w * 0.74 : Math.min(w - size * 0.55, w / 2 + frameW * 0.37)) +
        (1 - enter) * w * 0.03;
      const cy = h * (narrow ? 0.2 : 0.24) - (1 - enter) * h * 0.05 - leave * h * 0.7;
      const tilt = span(q, 0.08, 0.15) * (1 - span(q, DONE - 0.04, DONE + 0.03));
      section.style.setProperty("--can-x", `${cx - size / 2}px`);
      section.style.setProperty("--can-y", `${cy - size / 2}px`);
      section.style.setProperty("--can-size", `${size}px`);
      section.style.setProperty("--tilt", `${-36 * tilt}deg`);
      section.style.setProperty("--can-o", String(1 - leave));
      spout = { x: cx - size * 0.27, y: cy + size * 0.25 };

      // The stream swings from one stone to the next.
      const at = Math.max(0, Math.min(SPOTS.length - 1, (q - FIRST) / EACH));
      const from = Math.floor(at);
      const slide = span(at - from, 0.75, 1);
      const point = (i: number) => {
        const [x, y, bw, bh] = SPOTS[Math.min(SPOTS.length - 1, i)]?.box ?? [0, 0, 0, 0];
        return {
          x: frameLeft + ((x + bw / 2) / IW) * frameW,
          y: frameTop + ((y + bh * 0.72) / IH) * frameH,
        };
      };
      const a = point(from);
      const b = point(from + 1);
      aim = { x: mix(a.x, b.x, slide), y: mix(a.y, b.y, slide) };
      flow = span(q, 0.12, 0.16) * (1 - span(q, DONE - 0.07, DONE - 0.02));

      // Title letters tumble out of the spout and settle on the bare wall to the left.
      letters.forEach((el, i) => {
        const e = span(q, 0.15 + i * 0.022, 0.29 + i * 0.022);
        let hx = el.offsetWidth / 2;
        let hy = el.offsetHeight / 2;
        for (
          let node: HTMLElement | null = el;
          node && node !== stage;
          node = node.offsetParent as HTMLElement | null
        ) {
          hx += node.offsetLeft;
          hy += node.offsetTop;
        }
        const x = mix(spout.x, hx, e) - hx;
        const y = mix(spout.y, hy, e) + Math.sin(e * Math.PI) * h * 0.16 - hy;
        el.style.transform = `translate(${x}px, ${y}px) rotate(${(rand(i + 7) - 0.5) * 120 * (1 - e)}deg) scale(${mix(0.3, 1, e)})`;
        el.style.opacity = String(clamp(e * 5));
      });
    };

    const petal = (
      x: number,
      y: number,
      s: number,
      turn: number,
      colour: string,
      alpha: number,
    ) => {
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      g.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(turn * 1.7)));
      g.globalAlpha = alpha;
      g.fillStyle = colour;
      g.beginPath();
      g.moveTo(0, -s);
      g.bezierCurveTo(s * 0.95, -s * 0.55, s * 0.6, s * 0.75, 0, s);
      g.bezierCurveTo(-s * 0.6, s * 0.75, -s * 0.95, -s * 0.55, 0, -s);
      g.fill();
      g.restore();
    };

    const paint = (time: number) => {
      g.clearRect(0, 0, w, h);
      if (reduce) return;
      // The pour itself keeps running even while the reader stops scrolling.
      if (flow > 0.01) {
        const mx = mix(spout.x, aim.x, 0.62);
        const my = Math.min(spout.y, aim.y) - h * 0.04;
        const count = narrow ? 120 : 230;
        for (let i = 0; i < count; i += 1) {
          const t = (time / 1500 + rand(i)) % 1;
          const u = 1 - t;
          const spread = 6 + t * 38;
          const x = u * u * spout.x + 2 * u * t * mx + t * t * aim.x + (rand(i + 1) - 0.5) * spread;
          const y = u * u * spout.y + 2 * u * t * my + t * t * aim.y + (rand(i + 2) - 0.5) * spread;
          const alpha = flow * Math.min(1, t * 8, (1 - t) * 6);
          if (i % 3 === 0) {
            g.globalAlpha = alpha;
            g.fillStyle = "#fff0bf";
            g.shadowColor = "#ffe49a";
            g.shadowBlur = 10;
            g.beginPath();
            g.arc(x, y, 1.6 + rand(i + 3) * 2.8, 0, Math.PI * 2);
            g.fill();
            g.shadowBlur = 0;
          } else {
            petal(x, y, 6 + rand(i + 4) * 7, t * 7 + i, PETALS[i % PETALS.length] ?? "#fff", alpha);
          }
        }
        // A soft glow and a little splash where it lands.
        const glow = g.createRadialGradient(aim.x, aim.y, 0, aim.x, aim.y, frameW * 0.09);
        glow.addColorStop(0, "rgba(255,240,190,0.55)");
        glow.addColorStop(1, "rgba(255,240,190,0)");
        g.globalAlpha = flow;
        g.fillStyle = glow;
        g.fillRect(aim.x - frameW * 0.1, aim.y - frameW * 0.1, frameW * 0.2, frameW * 0.2);
        for (let i = 0; i < 26; i += 1) {
          const t = (time / 900 + rand(i + 50)) % 1;
          const x = aim.x + (rand(i + 60) - 0.5) * frameW * 0.16 * t;
          const y = aim.y - Math.sin(t * Math.PI) * (12 + rand(i + 70) * 50);
          petal(
            x,
            y,
            3 + rand(i) * 3,
            t * 5 + i,
            PETALS[i % PETALS.length] ?? "#fff",
            flow * (1 - t),
          );
        }
      }
      // Afterwards a few petals keep drifting through the room.
      const drift = span(shown, DONE, DONE + 0.08);
      if (drift > 0.01) {
        for (let i = 0; i < (narrow ? 10 : 18); i += 1) {
          const t = (time / (9000 + rand(i) * 6000) + rand(i + 5)) % 1;
          const x = rand(i + 11) * w + Math.sin(t * 9 + i) * 28;
          petal(
            x,
            t * (h + 40) - 20,
            5 + rand(i + 2) * 4,
            t * 8 + i,
            PETALS[i % PETALS.length] ?? "#fff",
            drift * 0.85,
          );
        }
      }
      g.globalAlpha = 1;
    };

    const tick = (time: number) => {
      const rect = section.getBoundingClientRect();
      const target = reduce
        ? 1
        : clamp(
            (window.innerHeight - h - rect.top) /
              Math.max(1, rect.height - h - window.innerHeight * 3),
          );
      shown = shown < 0 || reduce ? target : shown + (target - shown) * 0.12;
      if (Math.abs(shown - target) < 0.0004) shown = target;
      if (Math.abs(shown - last) > 0.0003) {
        last = shown;
        place(shown);
        setInRoom(shown > DONE);
      }
      paint(time);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        last = -1;
        raf = requestAnimationFrame(tick);
      }
    });
    layout();
    io.observe(section);
    window.addEventListener("resize", layout);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
    };
  }, []);

  const picked =
    hover === null ? null : artworks.find((a) => a.pick.flower === SPOTS[hover]?.flower);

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
        <img className="pr-bg" src={roomEmpty} alt="" aria-hidden="true" />
        <div className="pr-frame">
          <img className="pr-photo" src={roomEmpty} alt="Bốn bục đá trước tường xanh" />
          <img className="pr-photo pr-grown" src={roomBag} alt="" />
          <img
            className="pr-photo pr-full"
            src={roomBag}
            alt="Năm túi mica có quai cắm hoa trên bục đá"
          />
          {SPOTS.map((spot, i) => {
            const s = pct(i);
            return (
              <div
                key={spot.flower}
                className="pr-focus"
                data-on={hover === i}
                style={
                  {
                    "--hole": `radial-gradient(ellipse ${s.width * 0.75}% ${s.height * 0.75}% at ${s.cx}% ${s.cy}%, transparent 60%, #000 100%)`,
                  } as CSSProperties
                }
              />
            );
          })}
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
                tabIndex={inRoom ? 0 : -1}
                style={{
                  left: `${s.left}%`,
                  top: `${s.top}%`,
                  width: `${s.width}%`,
                  height: `${s.height}%`,
                }}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={() => onOpen(art)}
              />
            );
          })}
          {hover !== null && picked && (
            <p
              className="pr-tag"
              style={{ left: `${pct(hover).cx}%`, top: `${pct(hover).top + pct(hover).height}%` }}
            >
              {picked.name}
            </p>
          )}
          <div className="pr-sun" aria-hidden="true" />
        </div>

        <div className="pr-night" />
        <canvas className="pr-water" aria-hidden="true" />
        <img className="pr-can" src={can} alt="" />

        <div className="pr-caption">
          <h2 id="pr-title" className="pr-title" aria-label="Single Bloom">
            {TITLE.map((word) => (
              <span key={word} aria-hidden="true">
                {Array.from(word).map((ch, i) => (
                  <i key={i}>{ch}</i>
                ))}
              </span>
            ))}
          </h2>
          <h3>Túi mica có quai</h3>
          <p>Năm loài hoa trong chiếc túi trong suốt, cầm đi là thành quà.</p>
        </div>
        <p className="pr-hint" aria-hidden="true">
          Cuộn để tưới hoa ↓
        </p>
      </div>
    </section>
  );
}
