import { useEffect, useRef, useState } from "react";

import base from "@/assets/collection/round/base.webp";
import full from "@/assets/collection/round/full.webp";
import type { FlowerId } from "@/lib/catalog";
import { BOTANICAL_ZONES, type Artwork } from "@/lib/floral-archive";

const IW = 1672;
const IH = 941;

const files = import.meta.glob("@/assets/collection/bits/b*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;
/** Single blooms, petals and leaves, each cut out on its own. */
const BIT_URLS = Object.keys(files)
  .sort()
  .map((key) => files[key] ?? "");

/** Where each patch of arranged flowers sits (left, top, width, height), which box it dresses and when it lands. */
const CLUSTERS: readonly {
  at: readonly [number, number, number, number];
  box: number;
  land: number;
}[] = [
  { at: [426, 299, 165, 146], box: 0, land: 0.64 },
  { at: [284, 455, 249, 399], box: 3, land: 0.55 },
  { at: [704, 559, 120, 201], box: 1, land: 0.69 },
  { at: [805, 484, 95, 133], box: 1, land: 0.73 },
  { at: [916, 381, 79, 99], box: 1, land: 0.76 },
  { at: [1195, 330, 101, 273], box: 2, land: 0.66 },
  { at: [1114, 597, 245, 270], box: 4, land: 0.57 },
];

const BOXES: readonly { flower: FlowerId; at: readonly [number, number, number, number] }[] = [
  { flower: "lily", at: [566, 150, 190, 244] },
  { flower: "hydrangea", at: [778, 96, 210, 252] },
  { flower: "sunflower", at: [994, 210, 214, 280] },
  { flower: "tulip", at: [490, 442, 228, 282] },
  { flower: "rose", at: [898, 480, 226, 274] },
];

/** Watercolour drops: where they bleed from (share of the screen), when, and in which tint. */
const DROPS: readonly [number, number, number, string][] = [
  [0.96, 0.82, 0.0, "232,142,112"],
  [0.08, 0.2, 0.04, "236,160,128"],
  [0.7, 0.12, 0.1, "238,176,144"],
  [0.28, 0.86, 0.14, "240,190,160"],
  [0.5, 0.5, 0.22, "238,200,172"],
  [0.88, 0.3, 0.28, "234,206,184"],
  [0.14, 0.6, 0.32, "232,210,190"],
  [0.62, 0.82, 0.38, "228,210,190"],
  [0.4, 0.24, 0.44, "226,208,188"],
];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const span = (q: number, a: number, b: number) => smooth(clamp((q - a) / (b - a)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rand = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const box = ([x, y, w, h]: readonly [number, number, number, number]) => ({
  left: `${(x / IW) * 100}%`,
  top: `${(y / IH) * 100}%`,
  width: `${(w / IW) * 100}%`,
  height: `${(h / IH) * 100}%`,
});

/** Round mica boxes: the red wall washes into cream like watercolour and the flowers fly across to land. */
export function RoundRoom({ onOpen }: { onOpen: (art: Artwork) => void }) {
  const root = useRef<HTMLElement | null>(null);
  const [inRoom, setInRoom] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const artworks = BOTANICAL_ZONES[2]?.artworks ?? [];

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".ro-stage");
    const canvas = section?.querySelector<HTMLCanvasElement>(".ro-wash");
    const g = canvas?.getContext("2d");
    const grown = Array.from(section?.querySelectorAll<HTMLElement>(".ro-grow") ?? []);
    const air = section?.querySelector<HTMLCanvasElement>(".ro-bits");
    const pen = air?.getContext("2d");
    const halos = Array.from(section?.querySelectorAll<HTMLElement>(".ro-halo, .ro-glint") ?? []);
    if (!section || !stage || !canvas || !g || !air || !pen) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let frameW = 0;
    let frameH = 0;
    let raf = 0;
    let shown = -1;
    let last = -1;
    let then = 0;
    let frameX = 0;
    let frameY = 0;

    const images = BIT_URLS.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
    // each piece has its own depth, its own moment and its own patch to come down on
    const bits = images
      .map((img, n) => ({ img, n, depth: rand(n + 7), patch: n % CLUSTERS.length }))
      .sort((a, b) => a.depth - b.depth);

    /** Every bloom and leaf flies on its own, turning and flipping, then settles by its pedestal. */
    const fly = (q: number, time: number) => {
      pen.clearRect(0, 0, w, h);
      if (reduce || q <= 0.02 || q >= 0.94) return;
      for (const { img, n, depth, patch } of bits) {
        const spec = CLUSTERS[patch];
        if (!spec || !img.complete || !img.naturalWidth) continue;
        const [cx, cy, cw, ch] = spec.at;
        const settle = spec.land + rand(n + 9) * 0.07;
        const rise = span(q, 0.03 + rand(n) * 0.2, 0.34 + rand(n) * 0.18);
        const land = span(q, settle - 0.13, settle + 0.02);
        const alpha = Math.min(1, rise * 4) * (1 - span(q, settle + 0.01, settle + 0.08));
        if (rise <= 0 || alpha <= 0) continue;
        const tx = frameX + ((cx + cw * (0.15 + rand(n + 1) * 0.7)) / IW) * frameW;
        const ty = frameY + ((cy + ch * (0.15 + rand(n + 2) * 0.7)) / IH) * frameH;
        const hoverX = rand(n + 3) * w;
        const hoverY = (0.05 + rand(n + 4) * 0.82) * h;
        const startX = hoverX + (rand(n + 5) - 0.3) * w * 0.4;
        const lively = (1 - land) * rise;
        const wobbleX = Math.sin(time / (700 + depth * 500) + n) * (10 + depth * 18) * lively;
        const wobbleY = Math.cos(time / (900 + depth * 400) + n * 2) * 9 * lively;
        const x = mix(mix(startX, hoverX, rise), tx, land) + wobbleX;
        const y = mix(mix(h + 80 + rand(n + 6) * h * 0.3, hoverY, rise), ty, land) + wobbleY;
        const size = (frameW / 1344) * (0.6 + depth * 0.65) * mix(1.05, 0.55, land);
        pen.save();
        pen.translate(x, y);
        pen.rotate(
          (rand(n + 8) - 0.5) * 2.4 * (1 - land) +
            (1 - rise) * (rand(n) - 0.5) * 6 +
            Math.sin(time / 1100 + n) * 0.3 * lively,
        );
        // a slow flip, so petals and leaves catch the air
        pen.scale(1 - 0.45 * Math.abs(Math.sin(time / (800 + rand(n) * 700) + n)) * lively, 1);
        pen.globalAlpha = alpha;
        pen.drawImage(
          img,
          (-img.naturalWidth * size) / 2,
          (-img.naturalHeight * size) / 2,
          img.naturalWidth * size,
          img.naturalHeight * size,
        );
        pen.restore();
      }
    };

    const layout = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      const narrow = w < 768;
      frameW = narrow ? w * 1.55 : Math.min(w, (h * IW) / IH);
      frameH = (frameW * IH) / IW;
      section.style.setProperty("--fw", `${frameW}px`);
      const ratio = Math.min(1.5, window.devicePixelRatio || 1);
      air.width = w * ratio;
      air.height = h * ratio;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      frameX = narrow ? w / 2 - frameW * 0.49 : (w - frameW) / 2;
      frameY = narrow ? Math.max(0, h - frameH - h * 0.08) : h - frameH;
      section.style.setProperty("--fx", `${narrow ? w / 2 - frameW * 0.49 : (w - frameW) / 2}px`);
      section.style.setProperty(
        "--fy",
        `${narrow ? Math.max(0, h - frameH - h * 0.08) : h - frameH}px`,
      );
      // painted small and stretched up: the edges come out soft and wet, and it costs very little
      canvas.width = Math.ceil(w / 6);
      canvas.height = Math.ceil(h / 6);
      g.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0);
      last = -1;
    };

    const wash = (q: number) => {
      g.clearRect(0, 0, w, h);
      if (reduce || q <= 0 || q >= 0.62) return;
      const t = q / 0.45;
      const reach = Math.hypot(w, h) * 0.55;
      DROPS.forEach(([dx, dy, start, tint], n) => {
        const k = clamp((t - start) / 0.55);
        if (k <= 0) return;
        const radius = reach * (1 - (1 - k) ** 2);
        // three thin, uneven layers give the darker, ragged rim of real watercolour
        for (let layer = 0; layer < 3; layer += 1) {
          const size = radius * (1.08 - layer * 0.08);
          g.beginPath();
          for (let i = 0; i <= 96; i += 1) {
            const a = (i / 96) * Math.PI * 2;
            const wave =
              1 +
              0.16 * Math.sin(a * 3 + n + layer) +
              0.09 * Math.sin(a * 7 + n * 2 - layer) +
              0.02 * Math.sin(a * 13 + n);
            const x = dx * w + Math.cos(a) * size * wave;
            const y = dy * h + Math.sin(a) * size * wave;
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
          }
          g.closePath();
          g.fillStyle = `rgba(${tint},${0.34 * Math.min(1, k * 3)})`;
          g.fill();
        }
      });
      g.fillStyle = `rgba(222,203,183,${span(t, 0.7, 1)})`;
      g.fillRect(0, 0, w, h);
    };

    const place = (q: number) => {
      wash(q);
      stage.style.visibility = q <= 0.001 ? "hidden" : "visible";
      section.style.setProperty("--room", String(span(q, 0.36, 0.5)));
      section.style.setProperty("--full", String(span(q, 0.87, 0.93)));
      // the arranged flowers bloom into place as the loose ones reach them
      grown.forEach((el, i) => {
        const land = CLUSTERS[i]?.land ?? 1;
        el.style.opacity = String(span(q, land - 0.02, land + 0.1));
      });
      halos.forEach((el) => {
        const i = Number(el.dataset["n"]);
        el.setAttribute("data-on", String(q > (CLUSTERS[i]?.land ?? 1) + 0.075));
      });
    };

    const tick = (time: number) => {
      const rect = section.getBoundingClientRect();
      const q = reduce
        ? 1
        : clamp((window.innerHeight - h - rect.top) / Math.max(1, rect.height - h));
      const dt = Math.min(0.05, (time - (then || time)) / 1000);
      then = time;
      if (shown < 0) shown = rect.top > 0 ? 0 : q;
      // the wash, the flight and the landing have a top speed, so a quick flick still plays them (about 5s)
      const limit = dt / 5;
      shown =
        reduce || Math.abs(q - shown) < 0.0004
          ? q
          : shown + Math.max(-limit, Math.min(limit, (q - shown) * 0.11));
      if (Math.abs(shown - last) > 0.0003) {
        last = shown;
        place(shown);
        setInRoom(shown > 0.92);
      }
      fly(shown, time);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        shown = -1;
        last = -1;
        then = 0;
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
    hover === null ? null : artworks.find((a) => a.pick.flower === BOXES[hover]?.flower);
  const tagAt = BOXES[hover ?? 0]?.at ?? [0, 0, 0, 0];

  return (
    <section
      ref={root}
      className="ro"
      data-room="single"
      data-in={inRoom}
      aria-labelledby="ro-title"
    >
      <div className="ro-stage">
        <canvas className="ro-wash" aria-hidden="true" />
        <div className="ro-room">
          <div className="ro-frame">
            <img className="ro-photo" src={base} alt="Năm hộp mica tròn trên bục màu kem" />
            <img className="ro-photo ro-full" src={full} alt="" />
          </div>
          <div className="ro-caption">
            <h3 id="ro-title">Hộp mica tròn</h3>
            <p>Một khu vườn đứng giữa vòng tròn trong suốt, buộc nơ và ngọc trai.</p>
          </div>
        </div>
        <div className="ro-frame ro-front">
          {CLUSTERS.map((c, i) => (
            <span
              key={`h${i}`}
              className="ro-halo"
              data-n={i}
              aria-hidden="true"
              style={box(c.at)}
            />
          ))}
          {CLUSTERS.map((c, i) => {
            const [x, y, cw, ch] = c.at;
            const mask = `radial-gradient(ellipse ${((cw * 0.85) / IW) * 100}% ${((ch * 0.75) / IH) * 100}% at ${((x + cw / 2) / IW) * 100}% ${((y + ch / 2) / IH) * 100}%, #000 70%, transparent 100%)`;
            return (
              <img
                key={i}
                className="ro-grow"
                src={full}
                alt=""
                style={{ maskImage: mask, WebkitMaskImage: mask }}
              />
            );
          })}
          {CLUSTERS.map((c, i) => (
            <span
              key={`g${i}`}
              className="ro-glint"
              data-n={i}
              aria-hidden="true"
              style={box(BOXES[c.box]?.at ?? [0, 0, 0, 0])}
            />
          ))}
          {BOXES.map((b, i) => {
            const art = artworks.find((a) => a.pick.flower === b.flower);
            if (!art) return null;
            return (
              <button
                key={b.flower}
                type="button"
                className="ro-spot"
                aria-label={art.name}
                tabIndex={inRoom ? 0 : -1}
                style={box(b.at)}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={() => onOpen(art)}
              />
            );
          })}
          {picked && (
            <p
              className="pr-tag"
              style={{
                left: `${((tagAt[0] + tagAt[2] / 2) / IW) * 100}%`,
                top: `${((tagAt[1] + tagAt[3]) / IH) * 100}%`,
              }}
            >
              {picked.name}
            </p>
          )}
        </div>
        <canvas className="ro-bits" aria-hidden="true" />
      </div>
    </section>
  );
}
