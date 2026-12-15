import { useEffect, useRef, useState, type CSSProperties } from "react";

import arch from "@/assets/collection/rect/arch.webp";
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
const rand = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/** How much of the scroll it takes to walk from the green room through the arch into this one. */
const WALK = 0.4;
const FIRST = 0.44;
const EACH = 0.085;
const DONE = FIRST + EACH * CRATES.length + 0.06;

const polygon = (points: Crate["outline"]) =>
  `polygon(${points.map(([x, y]) => `${(x / IW) * 100}% ${(y / IH) * 100}%`).join(",")})`;

/** Loose leaves cut out of the photograph of the ivy wall, so their greens match it exactly. */
function cutLeaves(image: HTMLImageElement) {
  return Array.from({ length: 14 }, (_, i) => {
    const leaf = document.createElement("canvas");
    leaf.width = 48;
    leaf.height = 72;
    const g = leaf.getContext("2d");
    if (!g) return leaf;
    g.beginPath();
    g.moveTo(24, 2);
    g.bezierCurveTo(50, 20, 46, 52, 24, 70);
    g.bezierCurveTo(2, 52, -2, 20, 24, 2);
    g.clip();
    const x = i % 2 ? 1400 + rand(i) * 200 : 40 + rand(i) * 220;
    g.filter = "brightness(1.8) saturate(1.1)";
    g.drawImage(image, x, 80 + rand(i + 3) * 760, 34, 51, 0, 0, 48, 72);
    g.filter = "none";
    g.strokeStyle = "rgba(225, 245, 170, 0.55)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(24, 6);
    g.quadraticCurveTo(27, 36, 24, 68);
    g.stroke();
    return leaf;
  });
}

/** Rectangular mica boxes: we walk through a garden arch into the red room, then the boxes arrive. */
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
    const room = section?.querySelector<HTMLElement>(".rx-room");
    const door = section?.querySelector<HTMLElement>(".rx-door");
    const frameEl = section?.querySelector<HTMLElement>(".rx-frame");
    // the green room behind drifts aside as the wall with the arch arrives
    const before = section?.previousElementSibling?.querySelector<HTMLElement>(".pr-stage");
    if (!section || !stage || !room || !door || !frameEl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let frameH = 0;
    let doorW = 0;
    let raf = 0;
    let shown = -1;
    let last = -1;
    let then = 0;
    let wallLeft = 0; // left edge of the sliding ivy wall, in stage pixels

    const canvas = section.querySelector<HTMLCanvasElement>(".rx-leaves");
    const g = canvas?.getContext("2d");
    let leaves: HTMLCanvasElement[] = [];
    const photo = new Image();
    photo.onload = () => {
      leaves = cutLeaves(photo);
    };
    photo.src = arch;

    /** A flurry blows in from the right and runs ahead of the wall, hiding where the rooms meet. */
    const blow = (t: number, time: number) => {
      if (!canvas || !g) return;
      g.clearRect(0, 0, w, h);
      if (reduce || !leaves.length || t <= 0 || t >= 0.8) return;
      const count = w < 768 ? 130 : 300;
      for (let i = 0; i < count; i += 1) {
        const start = rand(i) * 0.3;
        const e = span(t, start, start + 0.22);
        if (e <= 0) continue;
        const gone = span(t, 0.52 + rand(i + 1) * 0.1, 0.68 + rand(i + 1) * 0.1);
        const ahead = rand(i + 2) ** 2 * w * 0.34 - w * 0.035;
        // the first few come from the two right-hand corners, the rest fill the whole edge
        const home =
          i < count * 0.3 ? (i % 2 ? rand(i + 3) * 0.3 : 0.7 + rand(i + 3) * 0.3) : rand(i + 3);
        const wobble = Math.sin(time / 420 + i) * 9;
        const x = mix(w + 60, wallLeft - ahead, e) + wobble - gone * w * 0.05;
        const y = home * h + Math.sin(e * 3 + i) * h * 0.05 + wobble * 0.6 + gone * h * 0.35;
        const size = (w < 768 ? 16 : 24) + rand(i + 4) ** 2 * (w < 768 ? 24 : 38);
        const leaf = leaves[i % leaves.length];
        if (!leaf || x > w + 50) continue;
        g.save();
        g.translate(x, y);
        g.rotate(rand(i + 5) * 6.3 + e * 4 + Math.sin(time / 500 + i) * 0.35);
        g.scale(0.45 + 0.55 * Math.abs(Math.cos(time / 600 + i * 1.7)), 1);
        g.globalAlpha = 1 - gone;
        g.drawImage(leaf, -size / 3, -size / 2, (size * 2) / 3, size);
        g.restore();
      }
    };

    const layout = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      const narrow = w < 768;
      const frameW = narrow ? w * 1.75 : Math.min(w, (h * IW) / IH);
      frameH = (frameW * IH) / IW;
      doorW = narrow ? w * 1.9 : Math.max(w, (h * IW) / IH);
      section.style.setProperty("--dw", `${doorW}px`);
      if (canvas && g) {
        const ratio = Math.min(1.5, window.devicePixelRatio || 1);
        canvas.width = w * ratio;
        canvas.height = h * ratio;
        g.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      section.style.setProperty("--fw", `${frameW}px`);
      section.style.setProperty("--fx", `${narrow ? w / 2 - frameW * 0.5 : (w - frameW) / 2}px`);
      section.style.setProperty(
        "--fy",
        `${narrow ? Math.max(0, h - frameH - h * 0.08) : h - frameH}px`,
      );
      last = -1;
    };

    const place = (q: number) => {
      // First the wall slides in from the right with the next room seen through its arch,
      // then we step forward: the arch grows past us and the room beyond comes up to full size.
      const t = clamp(q / WALK);
      const slide = span(t, 0.14, 0.56);
      const step = span(t, 0.57, 1);
      const left = (w - doorW) / 2;
      const offset = (1 - slide) * (w - left + 40);
      const depth = mix(0.8, 1, step);
      wallLeft = left + offset;
      door.style.transform = `translateX(${offset}px) scale(${4.4 ** step})`;
      door.style.visibility = t <= 0 || t >= 1 ? "hidden" : "visible";
      door.style.opacity = String(1 - span(t, 0.93, 1));
      room.style.visibility = t <= 0 ? "hidden" : "visible";
      // the wall colour fills the whole doorway; only the furnishings sit further back
      frameEl.style.scale = String(depth);
      // never let the next room show to the left of the wall
      const edge = t < 0.57 ? left + offset + 4 : 0;
      room.style.clipPath = edge > 0 ? `inset(0 0 0 ${edge}px)` : "none";
      section.style.setProperty("--feather", `${(1 - step) * 22}%`);
      section.style.setProperty("--shade", String(0.55 * (1 - step)));
      stage.style.pointerEvents = t >= 1 ? "auto" : "none";
      if (before) before.style.translate = `${-slide * 24}% 0`;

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

    const tick = (time: number) => {
      const rect = section.getBoundingClientRect();
      const q = reduce
        ? 1
        : clamp(
            (window.innerHeight - h - rect.top) /
              Math.max(1, rect.height - h - window.innerHeight * 2),
          );
      const dt = Math.min(0.05, (time - (then || time)) / 1000);
      then = time;
      if (shown < 0) shown = rect.top > 0 ? 0 : q;
      let step = (q - shown) * 0.11;
      // Walking through the arch has a top speed, so a quick flick still plays it out (about 3.5s).
      if (!reduce && (shown < WALK || q < WALK)) {
        const limit = (WALK / 3.5) * dt;
        step = Math.max(-limit, Math.min(limit, q - shown));
      }
      shown = reduce || Math.abs(q - shown) < 0.0004 ? q : shown + step;
      if (Math.abs(shown - last) > 0.0003) {
        last = shown;
        place(shown);
        setInRoom(shown > DONE);
      }
      blow(clamp(shown / WALK), time);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        shown = -1;
        last = -1;
        then = 0;
        raf = requestAnimationFrame(tick);
      } else if (before) {
        // The loop stops here, perhaps in the middle of the drift (a fast scroll or a jump).
        // Leave the green room exactly where it belongs: untouched if we are still ahead of this
        // room, fully aside if we have walked past it.
        before.style.translate = section.getBoundingClientRect().top > 0 ? "" : "-24% 0";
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
      if (before) before.style.translate = "";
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
        <div className="rx-room">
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
          <div className="rx-shade" />
        </div>
        <div className="rx-door" aria-hidden="true">
          <img src={arch} alt="" />
        </div>
        <canvas className="rx-leaves" aria-hidden="true" />
      </div>
    </section>
  );
}
