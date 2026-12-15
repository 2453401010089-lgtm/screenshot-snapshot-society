import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import closedImg from "@/assets/story/fin-env-closed.webp";
import openImg from "@/assets/story/fin-env-open.webp";

// 0 closed · 1 opens · 2 letter slides out · 3-5 the camera moves in and the words are written
const STEPS = [0.1, 0.24, 0.38, 0.56, 0.76];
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

type Fly = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number; // 0 far .. 1 near
  speed: number;
  turn: number;
  phase: number;
  period: number;
  start: number;
  tint: number;
  mate: number; // keeps the pen company while the words are written
};

function sprite(inner: string, mid: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, inner);
    gr.addColorStop(0.18, mid);
    gr.addColorStop(0.5, "rgba(255,170,90,0.14)");
    gr.addColorStop(1, "rgba(255,150,80,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  }
  return c;
}

/** Fireflies pour out of the envelope when it opens, and keep the pen company while the words are written. */
function useFireflies(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".fin-stage");
    const back = section?.querySelector<HTMLCanvasElement>(".fin-ff--back");
    const front = section?.querySelector<HTMLCanvasElement>(".fin-ff--front");
    const bctx = back?.getContext("2d");
    const fctx = front?.getContext("2d");
    if (!section || !stage || !back || !front || !bctx || !fctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      back.hidden = true;
      front.hidden = true;
      return;
    }
    const sprites = [
      sprite("rgba(255,252,230,1)", "rgba(255,214,120,0.8)"),
      sprite("rgba(255,244,214,1)", "rgba(255,190,120,0.75)"),
    ];

    let w = 0;
    let h = 0;
    let flies: Fly[] = [];
    let raf = 0;
    let last = 0;
    let fade = 0;
    let released = false;
    let lastStep = -2;
    let stepAt = 0;
    let dead = false;

    const size = () => {
      const r = stage.getBoundingClientRect();
      w = r.width;
      h = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      for (const [c, g] of [
        [back, bctx],
        [front, fctx],
      ] as const) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(stage);

    const release = (now: number) => {
      const slot = section.querySelector<HTMLElement>(".env-slot");
      const s = stage.getBoundingClientRect();
      const r = slot?.getBoundingClientRect();
      const ox = r ? r.left - s.left + r.width / 2 : w / 2;
      const oy = r ? r.top - s.top + r.height * 0.4 : h * 0.6;
      const n = w < h ? 46 : 96;
      flies = Array.from({ length: n }, (_, i) => {
        const z = i % 10 === 0 ? 0.85 + Math.random() * 0.15 : Math.random() ** 1.6 * 0.75;
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
        const sp = 5 + Math.random() * 8;
        return {
          x: ox + (Math.random() - 0.5) * 40,
          y: oy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          z,
          speed: 0.18 + z * 0.5 + Math.random() * 0.2,
          turn: 0.6 + Math.random() * 1.2,
          phase: Math.random() * 6.28,
          period: 1800 + Math.random() * 2800,
          start: now + i * 28,
          tint: i % 2,
          mate: i % 9 === 0 && z < 0.8 ? 1 : 0,
        };
      });
      released = true;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(48, now - (last || now)) / 16.67;
      last = now;
      const step = Number(section.dataset["step"] ?? "-1");
      if (step !== lastStep) {
        lastStep = step;
        stepAt = now;
        if (step >= 1 && !released) release(now);
        if (step < 1) released = false;
      }
      const target = step >= 1 ? 1 : 0;
      fade += (target - fade) * 0.04 * dt;
      bctx.clearRect(0, 0, w, h);
      fctx.clearRect(0, 0, w, h);
      if (fade < 0.01 && !flies.length) return;
      if (fade < 0.01 && step < 1) flies = [];

      // where the pen is: the word being written right now
      let penX = -1;
      let penY = -1;
      if (step >= 3) {
        const words = section.querySelectorAll<HTMLElement>(`[data-at="${step}"] .fin-w`);
        const idx = Math.floor((now - stepAt - 1400) / 110);
        const el = words[Math.max(0, Math.min(words.length - 1, idx))];
        if (el && idx >= 0 && idx < words.length + 6) {
          const r = el.getBoundingClientRect();
          const s = stage.getBoundingClientRect();
          penX = r.left - s.left + r.width;
          penY = r.top - s.top + r.height * 0.6;
        }
      }

      bctx.globalCompositeOperation = "lighter";
      fctx.globalCompositeOperation = "lighter";
      for (const f of flies) {
        if (now < f.start) continue;
        const age = (now - f.start) / 1000;
        const t = now * 0.001;
        // heading wanders smoothly; launch speed fades into a slow float
        const ang =
          f.phase + Math.sin(t * f.turn + f.phase) * 2.2 + Math.sin(t * 0.37 * f.turn) * 1.4;
        const lift = step >= 5 ? -0.12 : 0;
        f.vx += (Math.cos(ang) * f.speed - f.vx) * 0.03 * dt;
        f.vy += (Math.sin(ang) * f.speed * 0.8 - 0.06 + lift - f.vy) * 0.03 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.mate && penX >= 0) {
          const k = 0.045 * dt;
          f.x += (penX + Math.cos(t * 2 + f.phase) * 26 - f.x) * k;
          f.y += (penY + Math.sin(t * 2.6 + f.phase) * 20 - 6 - f.y) * k;
        }
        // keep them in the picture
        if (f.x < -20) f.vx += 0.2 * dt;
        if (f.x > w + 20) f.vx -= 0.2 * dt;
        if (f.y < -20) f.y = h + 10;
        if (f.y > h + 30) f.vy -= 0.2 * dt;

        const blink = 0.5 + 0.5 * Math.sin((now / f.period) * 6.28 + f.phase);
        const glow = 0.2 + 0.8 * blink ** 1.6;
        const appear = Math.min(1, age * 2.5);
        const r = 2.2 + f.z * 12;
        const a = glow * appear * fade * (f.z > 0.8 ? 0.4 : 0.55 + (1 - f.z) * 0.4);
        const onPaper = step >= 3 && f.z > 0.55 ? 0.25 : 1;
        const g = f.z > 0.55 ? fctx : bctx;
        g.globalAlpha = Math.min(1, a * onPaper);
        g.drawImage(sprites[f.tint]!, f.x - r * 3, f.y - r * 3, r * 6, r * 6);
      }
      bctx.globalAlpha = 1;
      fctx.globalAlpha = 1;
    };

    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting && !raf && !dead) {
        last = 0;
        raf = requestAnimationFrame(frame);
      } else if (!e?.isIntersecting) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(section);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [root]);
}

/** The ending: an envelope opens, a letter slides out, the camera moves in and the words are written. */
export function Finale() {
  const root = useRef<HTMLElement | null>(null);
  useFireflies(root);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".fin-stage");
    if (!section || !stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const size = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const phone = w < h;
      const k0 = Math.min((w * 0.92) / 670, (h * (phone ? 0.42 : 0.74)) / 570);
      const k1 = phone ? (w * 0.9) / 230 / 1.0 : Math.min((w * 0.66) / 325, (h * 1.5) / 325);
      stage.style.setProperty("--k0", k0.toFixed(4));
      stage.style.setProperty("--k1", k1.toFixed(4));
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(stage);

    let raf = 0;
    let step = -2;
    const tick = () => {
      const box = section.getBoundingClientRect();
      const h = stage.clientHeight;
      const q = reduce
        ? 1
        : clamp((window.innerHeight - h - box.top) / Math.max(1, box.height - h));
      const seen = box.top < window.innerHeight * 0.5;
      const next = reduce ? 5 : seen ? STEPS.filter((s) => q > s).length : -1;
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
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={root} className="fin" data-step="-1" aria-labelledby="fin-title">
      <div className="fin-stage">
        <span className="fin-glow" aria-hidden="true" />

        <canvas className="fin-ff fin-ff--back" aria-hidden="true" />

        <h2 id="fin-title" className="fin-title">
          LET YOUR FEELINGS <span>BLOOM</span>
        </h2>

        <div className="env-cam">
          <div className="env-scene">
            <img className="env-l env-back" src={openImg} alt="" />
            <span className="env-l env-inside" />
            <span className="env-l env-flapfill" />
            <div className="env-l env-slot">
              <div className="env-paper">
                <div className="env-text">
                  <p className="fin-p" data-at="3">
                    <Ink text="Mỗi bông hoa đều có cách nở riêng, cũng như mỗi người có một cách thể hiện tình cảm khác nhau." />
                  </p>
                  <p className="fin-p" data-at="4">
                    <Ink text="MADE TO BLOOM hy vọng rằng những sáng tạo của chúng mình sẽ trở thành một phần trong những khoảnh khắc đáng nhớ của bạn – từ những dịp đặc biệt đến những ngày bình thường cần một lời yêu thương." />
                  </p>
                  <div className="fin-p fin-end" data-at="5">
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
                  </div>
                </div>
                <span className="env-sheen" />
              </div>
            </div>
            <img className="env-l env-front" src={openImg} alt="" />
            <img className="env-l env-closed" src={closedImg} alt="" />
            <span className="env-sealglow" />
            <div className="env-flapwrap">
              <div className="env-flap">
                <img className="env-face env-flap-front" src={closedImg} alt="" />
                <span className="env-face env-flap-back" />
              </div>
            </div>
          </div>
        </div>

        <canvas className="fin-ff fin-ff--front" aria-hidden="true" />

        <Link to="/collection" className="fin-cta">
          EXPLORE COLLECTION
        </Link>
      </div>
    </section>
  );
}
