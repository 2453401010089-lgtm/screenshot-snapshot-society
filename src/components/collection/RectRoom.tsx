import { useEffect, useRef, useState, type CSSProperties } from "react";

import roomEmpty from "@/assets/collection/rect/empty.webp";
import roomFull from "@/assets/collection/rect/full.webp";
import type { FlowerId } from "@/lib/catalog";
import { BOTANICAL_ZONES, type Artwork } from "@/lib/floral-archive";

const IW = 1672;
const IH = 941;

interface Crate {
  flower: FlowerId;
  /** Outline of the box with its handle, in pixels of the 1672 × 941 photograph. */
  outline: readonly (readonly [number, number])[];
  body: readonly [number, number, number, number]; // left, top, right, bottom
  from: number; // which side it arrives from
}

/** Listed in the order they are delivered. */
const CRATES: readonly Crate[] = [
  {
    flower: "rose",
    body: [530, 232, 722, 361],
    outline: [
      [530, 232],
      [552, 232],
      [556, 212],
      [598, 208],
      [658, 210],
      [660, 232],
      [722, 233],
      [722, 357],
      [632, 359],
      [616, 375],
      [596, 373],
      [600, 361],
      [532, 359],
    ],
    from: -1,
  },
  {
    flower: "tulip",
    body: [520, 476, 718, 635],
    outline: [
      [520, 477],
      [586, 476],
      [590, 455],
      [646, 453],
      [652, 473],
      [717, 472],
      [718, 626],
      [536, 636],
      [520, 620],
    ],
    from: -1,
  },
  {
    flower: "lily",
    body: [752, 201, 928, 336],
    outline: [
      [753, 202],
      [820, 201],
      [822, 179],
      [878, 178],
      [900, 184],
      [944, 197],
      [942, 232],
      [928, 235],
      [927, 335],
      [754, 336],
    ],
    from: 1,
  },
  {
    flower: "sunflower",
    body: [914, 410, 1154, 600],
    outline: [
      [915, 411],
      [934, 410],
      [940, 397],
      [996, 374],
      [1032, 364],
      [1052, 372],
      [1062, 410],
      [1154, 413],
      [1151, 580],
      [1072, 600],
      [1064, 606],
      [1030, 603],
      [1000, 586],
      [916, 582],
    ],
    from: 1,
  },
  {
    flower: "hydrangea",
    body: [953, 117, 1173, 265],
    outline: [
      [954, 122],
      [1027, 121],
      [1029, 97],
      [1096, 96],
      [1100, 118],
      [1173, 118],
      [1171, 263],
      [955, 263],
    ],
    from: 1,
  },
];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const span = (q: number, a: number, b: number) => smooth(clamp((q - a) / (b - a)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** How much of the scroll the sunbeam takes to carry us from the green room into this one. */
const WIPE = 0.3;
const FIRST = 0.33;
const EACH = 0.1;
const DONE = FIRST + EACH * CRATES.length + 0.06;

const polygon = (points: Crate["outline"]) =>
  `polygon(${points.map(([x, y]) => `${(x / IW) * 100}% ${(y / IH) * 100}%`).join(",")})`;

/** Rectangular mica boxes: a band of sun sweeps into the red room and the boxes are delivered. */
export function RectRoom({ onOpen }: { onOpen: (art: Artwork) => void }) {
  const root = useRef<HTMLElement | null>(null);
  const [inRoom, setInRoom] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const artworks = BOTANICAL_ZONES[1]?.artworks ?? [];

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".rx-stage");
    const crates = Array.from(section?.querySelectorAll<HTMLElement>(".rx-crate") ?? []);
    const dust = Array.from(section?.querySelectorAll<HTMLElement>(".rx-burst") ?? []);
    if (!section || !stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let frameH = 0;
    let raf = 0;
    let shown = -1;
    let last = -1;

    const layout = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      const narrow = w < 768;
      const frameW = narrow ? w * 1.75 : Math.min(w, (h * IW) / IH);
      frameH = (frameW * IH) / IW;
      section.style.setProperty("--fw", `${frameW}px`);
      section.style.setProperty("--fx", `${narrow ? w / 2 - frameW * 0.5 : (w - frameW) / 2}px`);
      section.style.setProperty(
        "--fy",
        `${narrow ? Math.max(0, h - frameH - h * 0.08) : h - frameH}px`,
      );
      last = -1;
    };

    const place = (q: number) => {
      // The slanted edge of the sunbeam travels from right to left.
      const t = span(q, 0.01, WIPE);
      const top = mix(132, -6, t);
      const bottom = mix(104, -34, t);
      stage.style.clipPath =
        t >= 1 ? "none" : `polygon(${top}% 0, 101% 0, 101% 100%, ${bottom}% 100%)`;
      // A bar of warm light rides along that edge.
      section.style.setProperty("--beam-x", `${(((top + bottom) / 2) * w) / 100}px`);
      section.style.setProperty("--beam-a", `${Math.atan((((top - bottom) / 100) * w) / h)}rad`);
      section.style.setProperty(
        "--beam",
        String(t <= 0 || t >= 1 ? 0 : Math.min(1, Math.sin(t * Math.PI) * 2)),
      );
      // The camera settles back as we arrive.
      section.style.setProperty("--zoom", String(mix(1.06, 1, t)));

      crates.forEach((el, i) => {
        const spec = CRATES[i];
        if (!spec) return;
        const k = clamp((q - FIRST - i * EACH) / (EACH * 1.35));
        const e = 1 - (1 - k) ** 3;
        const x = (1 - e) * spec.from * w * 0.22;
        const y = -(1 - e) * frameH * 0.55 - Math.sin(e * Math.PI) * frameH * 0.06;
        el.style.transform = `translate(${x}px, ${y}px) rotate(${(1 - e) * spec.from * 11}deg) scale(${mix(1.18, 1, e)})`;
        el.style.opacity = String(clamp(k * 4));
        dust[i]?.setAttribute("data-on", String(k >= 0.9));
      });
      section.style.setProperty("--floor", String(span(q, DONE - 0.08, DONE)));
    };

    const tick = () => {
      const rect = section.getBoundingClientRect();
      const q = reduce
        ? 1
        : clamp((window.innerHeight - h - rect.top) / Math.max(1, rect.height - h));
      shown = shown < 0 || reduce ? q : shown + (q - shown) * 0.11;
      if (Math.abs(shown - q) < 0.0004) shown = q;
      if (Math.abs(shown - last) > 0.0003) {
        last = shown;
        place(shown);
        setInRoom(shown > DONE);
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        shown = -1;
        last = -1;
        raf = requestAnimationFrame(tick);
      }
    });
    layout();
    place(0);
    io.observe(section);
    window.addEventListener("resize", layout);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
    };
  }, []);

  const picked =
    hover === null ? null : artworks.find((a) => a.pick.flower === CRATES[hover]?.flower);
  const area = (i: number) => {
    const [l, t, r, b] = CRATES[i]?.body ?? [0, 0, 0, 0];
    return {
      left: (l / IW) * 100,
      top: (t / IH) * 100,
      width: ((r - l) / IW) * 100,
      height: ((b - t) / IH) * 100,
      cx: ((l + r) / 2 / IW) * 100,
      cy: ((t + b) / 2 / IH) * 100,
    };
  };

  return (
    <section
      ref={root}
      className="rx"
      data-room="single"
      data-in={inRoom}
      aria-labelledby="rx-title"
    >
      <div className="rx-stage">
        <div className="rx-frame">
          <img className="rx-photo" src={roomEmpty} alt="Năm bục gỗ đen trước tường đỏ gạch" />
          <img className="rx-photo rx-floor" src={roomFull} alt="" />
          {CRATES.map((crate, i) => {
            const s = area(i);
            return (
              <div
                key={crate.flower}
                className="rx-crate"
                style={{ transformOrigin: `${s.cx}% ${s.cy}%` }}
                aria-hidden="true"
              >
                <img
                  className="rx-box"
                  src={roomFull}
                  alt=""
                  data-lift={hover === i}
                  style={{ clipPath: polygon(crate.outline) }}
                />
              </div>
            );
          })}
          {CRATES.map((crate, i) => {
            const s = area(i);
            return (
              <span
                key={crate.flower}
                className="rx-burst"
                style={{ left: `${s.cx}%`, top: `${s.top + s.height}%` }}
                aria-hidden="true"
              >
                {Array.from({ length: 12 }, (_, n) => (
                  <i key={n} style={{ "--a": `${n * 30}deg` } as CSSProperties} />
                ))}
              </span>
            );
          })}
          {CRATES.map((crate, i) => {
            const art = artworks.find((a) => a.pick.flower === crate.flower);
            const s = area(i);
            if (!art) return null;
            return (
              <button
                key={crate.flower}
                type="button"
                className="rx-spot"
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
              style={{
                left: `${area(hover).cx}%`,
                top: `${area(hover).top + area(hover).height}%`,
              }}
            >
              {picked.name}
            </p>
          )}
          {/* candle and bulb light breathing gently */}
          {[
            [417, 225],
            [490, 155],
            [415, 775],
            [1180, 860],
            [859, 372],
          ].map(([x = 0, y = 0]) => (
            <b
              key={x}
              className="rx-glow"
              style={{ left: `${(x / IW) * 100}%`, top: `${(y / IH) * 100}%` }}
              aria-hidden="true"
            />
          ))}
          <div className="rx-shine" aria-hidden="true" />
        </div>
        <div className="rx-caption">
          <h3 id="rx-title">Hộp mica chữ nhật</h3>
          <p>Cả một khu vườn nhỏ gói trong hộp, có quai để xách đi tặng.</p>
        </div>
        <div className="rx-beam" aria-hidden="true" />
      </div>
    </section>
  );
}
