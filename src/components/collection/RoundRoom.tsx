import { useEffect, useRef, useState } from "react";

import base from "@/assets/collection/round/base.webp";
import full from "@/assets/collection/round/full.webp";
import type { FlowerId } from "@/lib/catalog";
import { BOTANICAL_ZONES, type Artwork } from "@/lib/floral-archive";

const IW = 1672;
const IH = 941;

const files = import.meta.glob("@/assets/collection/round/c*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;
const CLUSTER_URLS = Object.keys(files)
  .sort()
  .map((key) => files[key] ?? "");

/** Where each cut-out cluster belongs (left, top, width, height), which box it dresses and when it lands. */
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
    const flowers = Array.from(section?.querySelectorAll<HTMLElement>(".ro-flower") ?? []);
    const halos = Array.from(section?.querySelectorAll<HTMLElement>(".ro-halo, .ro-glint") ?? []);
    if (!section || !stage || !canvas || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let frameW = 0;
    let frameH = 0;
    let raf = 0;
    let shown = -1;
    let last = -1;
    let then = 0;

    const layout = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      const narrow = w < 768;
      frameW = narrow ? w * 1.55 : Math.min(w, (h * IW) / IH);
      frameH = (frameW * IH) / IW;
      section.style.setProperty("--fw", `${frameW}px`);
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
      // once the photograph is whole, the loose cut-outs step aside
      section.style.setProperty("--loose", String(1 - span(q, 0.93, 0.95)));
      const top = h - frameH;

      flowers.forEach((el, i) => {
        const spec = CLUSTERS[i];
        if (!spec) return;
        const [x, y, cw, ch] = spec.at;
        const cx = ((x + cw / 2) / IW) * frameW;
        const cy = ((y + ch / 2) / IH) * frameH;
        const rise = span(q, 0.03 + i * 0.022, 0.34 + i * 0.022);
        const land = span(q, spec.land - 0.05, spec.land + 0.09);
        // up from below the red room, adrift while the colour spreads, then down into place
        const driftX = (rand(i + 1) - 0.5) * frameW * 0.22;
        const driftY = -(0.08 + rand(i + 2) * 0.2) * frameH;
        const startY = h - top - cy + frameH * 0.25;
        const startX = (cx < frameW / 2 ? 1 : -1) * frameW * (0.1 + rand(i + 3) * 0.2);
        const sway = Math.sin(rise * Math.PI * 2 + i) * frameW * 0.045 * (1 - land);
        const tx = (startX + (driftX - startX) * rise) * (1 - land) + sway;
        const ty =
          (startY + (driftY - startY) * rise) * (1 - land) -
          Math.sin(land * Math.PI) * frameH * 0.04;
        const turn =
          ((1 - rise) * (rand(i + 4) - 0.5) * 320 + (rand(i + 5) - 0.5) * 50) * (1 - land);
        el.style.transform = `translate(${tx}px, ${ty}px) rotate(${turn}deg) scale(${1 + 0.45 * (1 - land) * rise})`;
        el.style.opacity = String(clamp(rise * 5));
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
          {CLUSTERS.map((c, i) => (
            <img key={i} className="ro-flower" src={CLUSTER_URLS[i]} alt="" style={box(c.at)} />
          ))}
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
      </div>
    </section>
  );
}
