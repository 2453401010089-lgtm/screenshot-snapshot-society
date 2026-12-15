import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

// the envelope opening, as a sequence of frames that is scrubbed by the scroll
const FRAME_URLS = Object.entries(
  import.meta.glob("../../assets/story/env-seq/*.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, url]) => url as string);

// scene units: the frames are 680 x 600, the mouth of the envelope sits at y = 258
const SW = 680;
const SH = 600;
const MOUTH = 258;
const PAPER_TOP = 8;
const FOCUS_Y = 130;

// what each step means (data-step drives the glow, the fireflies and the button only)
// 0 closed · 1 flap lifts · 2 letter slides out · 3-5 the words are written, one paragraph per step
const STEPS = [0.16, 0.3, 0.5, 0.65, 0.81];
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

const P1 =
  "Mỗi bông hoa đều có cách nở riêng, cũng như mỗi người có một cách thể hiện tình cảm khác nhau.";
const P2 =
  "MADE TO BLOOM hy vọng rằng những sáng tạo của chúng mình sẽ trở thành một phần trong những khoảnh khắc đáng nhớ của bạn – từ những dịp đặc biệt đến những ngày bình thường cần một lời yêu thương.";
const P3 = "Cảm ơn bạn đã ghé thăm khu vườn nhỏ của MADE TO BLOOM.";
const words = (s: string) => s.split(" ").length;
// [paragraph, words, written from, written to, fades out from, fades out to]
const PARAS = [
  { at: 3, n: words(P1) + 0.4, w0: 0.5, w1: 0.6, o0: 0.63, o1: 0.65 },
  { at: 4, n: words(P2) + 0.4, w0: 0.65, w1: 0.77, o0: 0.79, o1: 0.81 },
  { at: 5, n: words(P3) + 2.4, w0: 0.81, w1: 0.92, o0: 2, o1: 3 },
] as const;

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
    let dead = false;

    const size = () => {
      const r = stage.getBoundingClientRect();
      w = r.width;
      h = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
      const slot = section.querySelector<HTMLElement>(".env-lw");
      const s = stage.getBoundingClientRect();
      const r = slot?.getBoundingClientRect();
      const ox = r ? r.left - s.left + r.width / 2 : w / 2;
      const oy = r ? r.top - s.top + r.height * 0.85 : h * 0.6;
      const n = w < h ? 22 : 46;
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
      if (now - last < 30) return; // about 33 frames a second is plenty for a soft glow
      const dt = Math.min(64, now - (last || now)) / 16.67;
      last = now;
      const step = Number(section.dataset["step"] ?? "-1");
      if (step !== lastStep) {
        lastStep = step;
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
        const idx = Number(section.dataset["pen"] ?? "-1");
        const el = words[Math.max(0, Math.min(words.length - 1, idx))];
        if (el && idx >= 0) {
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

type Para = (typeof PARAS)[number];

/** The ending: an envelope opens as you scroll, a letter slides out, the camera moves in and the words are written. */
export function Finale() {
  const root = useRef<HTMLElement | null>(null);
  useFireflies(root);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".fin-stage");
    const scene = section?.querySelector<HTMLElement>(".env-scene");
    const cv = section?.querySelector<HTMLCanvasElement>(".env-cv");
    const paper = section?.querySelector<HTMLElement>(".env-paper");
    const ctx = cv?.getContext("2d");
    if (!section || !stage || !scene || !cv || !paper || !ctx || !FRAME_URLS.length) return;
    const paras = Array.from(section.querySelectorAll<HTMLElement>(".fin-p"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- frames: loaded when the section is near, kept as decoded bitmaps
    const phone = () => stage.clientWidth < stage.clientHeight;
    const stride = phone() ? 2 : 1;
    const urls = FRAME_URLS.filter((_, i) => i % stride === 0 || i === FRAME_URLS.length - 1);
    const frames: (ImageBitmap | HTMLImageElement | undefined)[] = new Array(urls.length);
    let loading = false;
    let dead = false;
    const load = () => {
      if (loading) return;
      loading = true;
      urls.forEach((url, i) => {
        const img = new Image();
        img.decoding = "async";
        img.src = url;
        img
          .decode()
          .then((): ImageBitmap | HTMLImageElement | Promise<ImageBitmap> =>
            typeof createImageBitmap === "function" ? createImageBitmap(img) : img,
          )
          .catch((): HTMLImageElement => img)
          .then((f) => {
            if (dead) return;
            frames[i] = f;
            lastKey = "";
            kick();
          });
      });
    };

    // ---- layout: how big the scene is at the start and at the end of the camera move
    let k0 = 0.6;
    let k1 = 1.8;
    let stageH = 700;
    const size = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      stageH = h;
      const p = w < h;
      k0 = Math.min((w * 0.94) / SW, (h * (p ? 0.5 : 0.8)) / SH);
      k1 = Math.min((w * (p ? 0.92 : 0.62)) / 330, (h * 0.7) / (MOUTH - PAPER_TOP));
      stage.style.setProperty("--k0", k0.toFixed(4));
      lastKey = "";
      kick();
    };

    // ---- the picture: two neighbouring frames, blended, and dimmed once the camera moves in
    let lastKey = "";
    const draw = (f: number, dim: number) => {
      const key = `${f.toFixed(2)}|${dim.toFixed(3)}`;
      if (key === lastKey) return;
      lastKey = key;
      const last = frames.length - 1;
      const x = clamp(f) * last;
      const i = Math.floor(x);
      const t = x - i;
      let a = frames[i];
      for (let j = i; !a && j >= 0; j--) a = frames[j];
      const b = frames[Math.min(i + 1, last)];
      ctx.clearRect(0, 0, SW, SH);
      if (a) ctx.drawImage(a, 0, 0);
      if (b && b !== a && t > 0.02) {
        ctx.globalAlpha = t;
        ctx.drawImage(b, 0, 0);
        ctx.globalAlpha = 1;
      }
      if (dim > 0.01) {
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = `rgba(38, 8, 22, ${dim})`;
        ctx.fillRect(0, 0, SW, SH);
        ctx.globalCompositeOperation = "source-over";
      }
    };

    // ---- everything below is a pure function of the scroll position q (0..1)
    let step = -2;
    let pen = "";
    const set = (el: HTMLElement, p: string, v: string) => {
      if (el.style.getPropertyValue(p) !== v) el.style.setProperty(p, v);
    };
    const apply = (q: number, seen: boolean) => {
      const next = reduce ? 5 : seen ? STEPS.filter((s) => q > s).length : -1;
      if (next !== step) {
        step = next;
        section.dataset["step"] = String(next);
      }

      // the flap lifts (a frame sequence), the letter slides out, the camera moves in
      const open = smooth((q - 0.04) / 0.22);
      const letter = smooth((q - 0.27) / 0.11);
      const cam = smooth((q - 0.36) / 0.14);
      draw(open, 0.68 * cam);

      const py = MOUTH + 14 + (PAPER_TOP - MOUTH - 14) * letter;
      const pyv = `translate3d(0, ${py.toFixed(1)}px, 0)`;
      if (paper.style.transform !== pyv) paper.style.transform = pyv;

      const s = k0 * Math.pow(k1 / k0, cam);
      const ty0 = stageH * 0.03;
      const ty1 = stageH * -0.03 + (SH / 2 - FOCUS_Y) * k1;
      const ty = ty0 + (ty1 - ty0) * cam;
      const tv = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      if (scene.style.transform !== tv) scene.style.transform = tv;

      // the words: each paragraph is written while its stretch of scroll goes by
      let nowPen = "-1";
      paras.forEach((el, i) => {
        const c: Para = PARAS[i]!;
        const p = clamp((q - c.w0) / (c.w1 - c.w0));
        const o = clamp((q - c.w0) / 0.012) * (1 - clamp((q - c.o0) / (c.o1 - c.o0)));
        set(el, "--p", p.toFixed(4));
        set(el, "--o", o.toFixed(3));
        if (p > 0 && p < 1 && o > 0.5) nowPen = String(Math.floor(p * c.n));
      });
      if (nowPen !== pen) {
        pen = nowPen;
        section.dataset["pen"] = nowPen;
      }
    };

    // ---- the scroll, smoothed a little so a wheel that jumps does not stutter
    let raf = 0;
    let target = 0;
    let cur = 0;
    let tPrev = 0;
    let seen = false;
    let first = true;
    const read = () => {
      const box = section.getBoundingClientRect();
      const h = stage.clientHeight;
      target = reduce ? 1 : clamp((window.innerHeight - h - box.top) / Math.max(1, box.height - h));
      seen = box.top < window.innerHeight * 0.5;
      if (box.top < window.innerHeight * 2.2) load();
    };
    const loop = (now: number) => {
      const dt = Math.min(64, now - (tPrev || now));
      tPrev = now;
      cur = first || reduce ? target : cur + (target - cur) * (1 - Math.exp(-dt / 90));
      first = false;
      if (Math.abs(target - cur) < 0.0002) cur = target;
      apply(cur, seen);
      if (cur !== target) raf = requestAnimationFrame(loop);
      else {
        raf = 0;
        tPrev = 0;
      }
    };
    function kick() {
      read();
      if (!raf && !dead) raf = requestAnimationFrame(loop);
    }

    size();
    const onScroll = () => kick();
    window.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) kick();
      },
      { rootMargin: "100% 0px 100% 0px" },
    );
    io.observe(section);
    return () => {
      dead = true;
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const n1 = PARAS[0].n;
  const n2 = PARAS[1].n;
  const n3 = PARAS[2].n;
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
            <canvas className="env-cv" width={SW} height={SH} aria-hidden="true" />
            <div className="env-lw">
              <div className="env-paper">
                <div className="env-text">
                  <p className="fin-p" data-at="3" style={{ "--n": n1 } as React.CSSProperties}>
                    <Ink text={P1} />
                  </p>
                  <p className="fin-p" data-at="4" style={{ "--n": n2 } as React.CSSProperties}>
                    <Ink text={P2} />
                  </p>
                  <div
                    className="fin-p fin-end"
                    data-at="5"
                    style={{ "--n": n3 } as React.CSSProperties}
                  >
                    <p className="fin-thanks">
                      <Ink text={P3} />
                    </p>
                    <p className="fin-slogan">
                      <span className="fin-w" style={{ "--w": 12 } as React.CSSProperties}>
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
