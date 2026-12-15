import { useEffect, useRef } from "react";

import boxImg from "@/assets/about/open-box.webp";
import cardImg from "@/assets/about/open-card.webp";

const PHRASES = ["Đề cao cảm xúc.", "Mang dấu ấn cá nhân.", "Lưu giữ kỷ niệm."] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before `a`, 1 after `b`, eased in between. */
const seg = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));

type Look = {
  lamp: number;
  lx: number;
  ly: number;
  lr: number;
  pen: number;
  card: number;
  glow: number;
  sweep: number;
};

/** The light follows the words: one flower side, then a pen stroke, then the whole box. */
function look(p: number): Look {
  const a = seg(p, 0, 0.08);
  const s1 = seg(p, 0.08, 0.3);
  const move = seg(p, 0.34, 0.42);
  const s2 = seg(p, 0.4, 0.62);
  const s3 = seg(p, 0.66, 0.84);
  return {
    lamp: a,
    lx: lerp(30, 64, move),
    ly: lerp(52, 60, move),
    lr: lerp(1, 32, s1) + lerp(0, 3, move) + lerp(0, 100, s3),
    pen: s2,
    card: seg(p, 0.7, 0.88),
    glow: s3,
    sweep: p,
  };
}

function activeIndex(p: number) {
  if (p < 0.08) return -1;
  if (p < 0.36) return 0;
  if (p < 0.66) return 1;
  return 2;
}

function glowSprite() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,246,220,1)");
    gr.addColorStop(0.2, "rgba(255,206,130,0.7)");
    gr.addColorStop(0.55, "rgba(255,160,90,0.14)");
    gr.addColorStop(1, "rgba(255,150,80,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  }
  return c;
}

/** The opening of ABOUT US: a dark box of flowers that the light wakes up while three phrases are read. */
export function AboutOpening() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".ab-o-stage");
    const canvas = section?.querySelector<HTMLCanvasElement>(".ab-o-motes");
    const ctx = canvas?.getContext("2d");
    if (!section || !stage || !canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let target = 0;
    let p = 0;
    let raf = 0;
    let visible = false;
    let idx = -2;
    let w = 0;
    let h = 0;
    let level = 0;
    const sprite = glowSprite();
    const motes = Array.from({ length: 44 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.4 + Math.random() ** 2 * 9,
      vy: 0.00006 + Math.random() * 0.00022,
      sway: 0.0003 + Math.random() * 0.0007,
      ph: Math.random() * 6.28,
      per: 2200 + Math.random() * 3600,
    }));

    const measure = () => {
      const r = stage.getBoundingClientRect();
      w = r.width;
      h = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    const readScroll = () => {
      const r = section.getBoundingClientRect();
      const span = section.offsetHeight - stage.offsetHeight;
      target = clamp(-r.top / Math.max(1, span));
    };
    readScroll();
    if (reduce) p = target;

    const apply = () => {
      const l = look(p);
      const s = stage.style;
      s.setProperty("--lamp", l.lamp.toFixed(3));
      s.setProperty("--lx", `${l.lx.toFixed(2)}%`);
      s.setProperty("--ly", `${l.ly.toFixed(2)}%`);
      s.setProperty("--lr", `${l.lr.toFixed(2)}%`);
      s.setProperty("--pen", l.pen.toFixed(3));
      s.setProperty("--card", l.card.toFixed(3));
      s.setProperty("--glow", l.glow.toFixed(3));
      s.setProperty("--sw", `${(140 - l.sweep * 190).toFixed(1)}%`);
      level = l.lamp * (0.35 + 0.65 * Math.max(l.lr / 40, l.glow));
      const i = activeIndex(p);
      if (i !== idx) {
        idx = i;
        stage.dataset["i"] = String(i);
      }
    };
    apply();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!reduce) p += (target - p) * 0.085;
      apply();
      ctx.clearRect(0, 0, w, h);
      if (reduce) return;
      ctx.globalCompositeOperation = "lighter";
      for (const m of motes) {
        m.y -= m.vy * 16;
        if (m.y < -0.05) m.y = 1.05;
        const x = (m.x + Math.sin(now * m.sway + m.ph) * 0.03) * w;
        const blink = 0.5 + 0.5 * Math.sin((now / m.per) * 6.28 + m.ph);
        const a = (0.12 + 0.55 * blink ** 1.5) * (0.25 + level * 0.75);
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(sprite, x - m.r * 3, m.y * h - m.r * 3, m.r * 6, m.r * 6);
      }
      ctx.globalAlpha = 1;
    };

    const onScroll = () => {
      readScroll();
      if (reduce) {
        p = target;
        apply();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(([e]) => {
      visible = Boolean(e?.isIntersecting);
      if (visible && !raf && !reduce) raf = requestAnimationFrame(frame);
      if (!visible) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(section);

    const tilt = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      stage.style.setProperty("--ty", `${(((e.clientX - r.left) / r.width) * 2 - 1) * 5}deg`);
      stage.style.setProperty("--tx", `${(((e.clientY - r.top) / r.height) * 2 - 1) * -4}deg`);
    };
    if (!reduce) stage.addEventListener("pointermove", tilt);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      stage.removeEventListener("pointermove", tilt);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <section id="ab-brand" className="ab-open" ref={root} aria-label="ABOUT US">
      <div className="ab-o-stage" data-i="-1">
        <canvas className="ab-o-motes" aria-hidden="true" />

        <div className="ab-o-text">
          <h1 className="ab-o-sr">MADE TO BLOOM — {PHRASES.join(" ")}</h1>
          <p className="ab-o-first" aria-hidden="true">
            Bloom your <em>feelings</em>
          </p>
          {PHRASES.map((ph, n) => (
            <p key={ph} className="ab-o-phrase" data-n={n} aria-hidden="true">
              {ph.split(" ").map((word, k) => (
                <span key={`${word}-${k}`} style={{ ["--w" as string]: k }}>
                  {word}&nbsp;
                </span>
              ))}
            </p>
          ))}
        </div>

        <div className="ab-o-box">
          <div className="ab-o-tilt">
            <img
              className="ab-o-img ab-o-dark"
              src={boxImg}
              alt="Hộp mica đựng hoa sáp có hương thơm của MADE TO BLOOM"
              width={1209}
              height={1300}
              fetchPriority="high"
              decoding="async"
            />
            <img
              className="ab-o-img ab-o-lit"
              src={boxImg}
              alt=""
              aria-hidden="true"
              width={1209}
              height={1300}
              decoding="async"
            />
            <span
              className="ab-o-glare"
              aria-hidden="true"
              style={{ maskImage: `url(${boxImg})`, WebkitMaskImage: `url(${boxImg})` }}
            />
            <span className="ab-o-pen" aria-hidden="true">
              <b>với tất cả yêu thương</b>
              <i />
            </span>
            <img
              className="ab-o-card"
              src={cardImg}
              alt=""
              aria-hidden="true"
              width={782}
              height={760}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <p className="ab-o-slogan" aria-hidden="true">
          Bloom your feelings
        </p>
        <p className="ab-o-cue" aria-hidden="true">
          <span>CUỘN</span>
          <i />
        </p>
        <ol className="ab-o-dots" aria-hidden="true">
          <li />
          <li />
          <li />
        </ol>
      </div>
    </section>
  );
}
