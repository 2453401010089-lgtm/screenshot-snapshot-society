import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

const STEPS = [0.16, 0.38, 0.66];
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Writes a line word by word, with a warm glow that travels with the pen. */
function Ink({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          <span className="fin-w" style={{ "--w": i + from } as React.CSSProperties}>
            {word}
          </span>{" "}
        </span>
      ))}
    </>
  );
}

type Dot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bx: number;
  by: number;
  tx: number;
  ty: number;
  r: number;
  a: number;
  wait: number;
  tint: number;
};
const TINTS = ["255,244,214", "247,211,145", "255,184,122"];

/** Dust that gathers into the word BLOOM, then opens into soft rings of light. */
function useLight(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = root.current;
    const canvas = section?.querySelector<HTMLCanvasElement>(".fin-canvas");
    const stage = section?.querySelector<HTMLElement>(".fin-stage");
    const ctx = canvas?.getContext("2d");
    if (!section || !canvas || !stage || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      canvas.hidden = true;
      return;
    }

    let w = 0;
    let h = 0;
    let dots: Dot[] = [];
    let raf = 0;
    let last = 0;
    let mode: "gather" | "free" = "gather";
    let burstAt = -1e9;
    let t0 = performance.now();
    let rings: number[] = [];
    let dead = false;

    const build = () => {
      const rect = stage.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, w < 600 ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // sample the word BLOOM from an offscreen canvas
      const off = document.createElement("canvas");
      off.width = Math.round(w);
      off.height = Math.round(h);
      const o = off.getContext("2d");
      const targets: [number, number][] = [];
      if (o) {
        const family =
          getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() ||
          "Georgia, serif";
        o.font = `700 100px ${family}`;
        const fit = (100 * w * 0.84) / Math.max(1, o.measureText("BLOOM").width);
        const size = Math.min(w * 0.2, h * 0.32, fit);
        o.font = `700 ${size}px ${family}`;
        o.textAlign = "center";
        o.textBaseline = "middle";
        o.fillStyle = "#fff";
        o.fillText("BLOOM", w / 2, h * 0.44);
        const px = o.getImageData(0, 0, off.width, off.height).data;
        const gap = w < 600 ? 5 : 6;
        for (let y = 0; y < off.height; y += gap)
          for (let x = 0; x < off.width; x += gap)
            if ((px[(y * off.width + x) * 4 + 3] ?? 0) > 128) targets.push([x, y]);
      }
      for (let i = targets.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [targets[i], targets[j]] = [targets[j]!, targets[i]!];
      }
      const n = Math.max(260, Math.min(targets.length, w < 600 ? 700 : 1500));
      dots = Array.from({ length: n }, (_, i) => {
        const [tx, ty] = targets[i % Math.max(1, targets.length)] ?? [w / 2, h / 2];
        const bx = (Math.random() - 0.5) * 0.3;
        const by = -0.04 - Math.random() * 0.2;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: bx,
          vy: by,
          bx,
          by,
          tx,
          ty,
          r: 0.7 + Math.random() * 1.7,
          a: 0.35 + Math.random() * 0.6,
          wait: Math.random() * 1100,
          tint: Math.floor(Math.random() * TINTS.length),
        };
      });
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(48, now - (last || now)) / 16.67;
      last = now;
      const step = Number(section.dataset["step"] ?? "-1");
      const want = step >= 1 ? "free" : "gather";
      if (want !== mode) {
        mode = want;
        if (mode === "free") {
          burstAt = now;
          rings = [now, now + 380, now + 760];
          for (const d of dots) {
            const dx = d.x - w / 2;
            const dy = d.y - h * 0.44;
            const len = Math.hypot(dx, dy) || 1;
            const sp = 1.2 + Math.random() * 6.5;
            d.vx = (dx / len) * sp;
            d.vy = (dy / len) * sp;
          }
        } else {
          t0 = now;
          for (const d of dots) d.wait = Math.random() * 1100;
        }
      }
      // the last scene lifts everything gently upwards, like pollen
      const lift = step >= 3 ? -0.5 : 0;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const since = now - t0;
      for (const d of dots) {
        if (mode === "gather") {
          if (step < 0 || since < d.wait) {
            d.x += d.vx * dt;
            d.y += d.vy * dt;
          } else {
            d.x += (d.tx - d.x) * 0.05 * dt;
            d.y += (d.ty - d.y) * 0.05 * dt;
            d.vx = d.bx;
            d.vy = d.by;
          }
        } else {
          d.vx += (d.bx - d.vx) * 0.012 * dt;
          d.vy += (d.by + lift - d.vy) * 0.012 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
        }
        if (d.x < -10) d.x = w + 10;
        else if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10;
        else if (d.y > h + 10) d.y = -10;
        const shimmer = 0.75 + 0.25 * Math.sin(now * 0.004 + d.wait);
        const burstFade = mode === "free" ? 0.55 + 0.45 * Math.exp(-(now - burstAt) / 900) : 1;
        const a = d.a * shimmer * burstFade;
        const r = d.r * 3.2;
        const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, r);
        g.addColorStop(0, `rgba(${TINTS[d.tint]},${a})`);
        g.addColorStop(1, `rgba(${TINTS[d.tint]},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(d.x - r, d.y - r, r * 2, r * 2);
      }
      // rings of light opening from where the word was
      for (const start of rings) {
        const p = (now - start) / 2800;
        if (p < 0 || p > 1) continue;
        const e = 1 - (1 - p) ** 3;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.44, e * Math.max(w, h) * 0.62, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,214,160,${0.5 * (1 - p) ** 2})`;
        ctx.lineWidth = 1.5 + (1 - p) * 3;
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const start = () => {
      if (dead || raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    build();
    void document.fonts?.ready.then(() => {
      if (!dead) build();
    });
    const ro = new ResizeObserver(() => build());
    ro.observe(stage);
    const io = new IntersectionObserver(([e]) => (e?.isIntersecting ? start() : stop()));
    io.observe(section);
    return () => {
      dead = true;
      stop();
      io.disconnect();
      ro.disconnect();
    };
  }, [root]);
}

/** The ending: light gathers into BLOOM, opens, and the closing words are written in gold. */
export function Finale() {
  const root = useRef<HTMLElement | null>(null);
  useLight(root);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".fin-stage");
    if (!section || !stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let step = -2;
    const tick = () => {
      const box = section.getBoundingClientRect();
      const h = stage.clientHeight;
      const q = reduce
        ? 1
        : clamp((window.innerHeight - h - box.top) / Math.max(1, box.height - h));
      const seen = box.top < window.innerHeight * 0.5;
      const next = reduce ? 3 : seen ? STEPS.filter((s) => q > s).length : -1;
      if (next !== step) {
        step = next;
        section.dataset["step"] = String(next);
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(section);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={root} className="fin" data-step="-1" aria-labelledby="fin-title">
      <div className="fin-stage">
        <span className="fin-glow" aria-hidden="true" />
        <canvas className="fin-canvas" aria-hidden="true" />

        <h2 id="fin-title" className="fin-title">
          LET YOUR FEELINGS <span className="fin-bloom-word">BLOOM</span>
        </h2>

        <div className="fin-copy">
          <p className="fin-p" data-at="1">
            <Ink text="Mỗi bông hoa đều có cách nở riêng, cũng như mỗi người có một cách thể hiện tình cảm khác nhau." />
          </p>
          <p className="fin-p" data-at="2">
            <Ink text="MADE TO BLOOM hy vọng rằng những sáng tạo của chúng mình sẽ trở thành một phần trong những khoảnh khắc đáng nhớ của bạn – từ những dịp đặc biệt đến những ngày bình thường cần một lời yêu thương." />
          </p>
          <div className="fin-p fin-end" data-at="3">
            <p className="fin-thanks">
              <Ink text="Cảm ơn bạn đã ghé thăm khu vườn nhỏ của MADE TO BLOOM." />
            </p>
            <p className="fin-slogan">
              <span className="fin-w" style={{ "--w": 11 } as React.CSSProperties}>
                BLOOM YOUR
              </span>{" "}
              <em className="fin-w" style={{ "--w": 13 } as React.CSSProperties}>
                FEELINGS.
              </em>
            </p>
            <Link to="/collection" className="fin-cta">
              EXPLORE COLLECTION
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
