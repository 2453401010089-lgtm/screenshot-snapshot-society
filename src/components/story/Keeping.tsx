import { useEffect, useRef, type CSSProperties } from "react";

import corner from "@/assets/story/corner.webp";

// the photograph is 1344 x 756 in its own units
const W = 1344;
const H = 756;

// the camera: which point of the photograph sits where on screen, and how close we are
const KEYS = [
  { px: 850, py: 440, sx: 0.7, sy: 0.5, zoom: 2.3, span: 520, ny: 0.62 }, // petals in the box
  { px: 545, py: 550, sx: 0.7, sy: 0.5, zoom: 2.1, span: 430, ny: 0.62 }, // the card
  { px: 672, py: 400, sx: 0.5, sy: 0.5, zoom: 1, span: 760, ny: 0.64 }, // the whole corner
  { px: 855, py: 420, sx: 0.64, sy: 0.5, zoom: 1.12, span: 560, ny: 0.62 }, // only the gift left
] as const;

const LINES = [
  "Chúng mình tin rằng, sự trân trọng không chỉ nằm trong món quà được trao đi, mà còn trong cách món quà ấy được chuẩn bị.",
  "Một tấm thiệp có thể lưu giữ lời nhắn mà người nhận muốn đọc lại. Một lớp mica trong suốt có thể nâng niu đóa hoa, để vẻ đẹp ấy hiện diện trong một góc nhỏ thân quen.",
  "Vì thế, chúng mình chăm chút từ những cánh hoa bên trong đến cách món quà được hoàn thiện bên ngoài. Không chỉ để món quà trở nên đẹp mắt, mà còn để mỗi lần nhìn lại, người nhận vẫn có thể nhớ về khoảnh khắc mình được trao tặng.",
  "Bởi đôi khi, điều đáng quý nhất không phải là món quà còn mới đến đâu, mà là tình cảm vẫn còn nguyên vẹn đến thế nào.",
];

const MOVES = [0.17, 0.4, 0.62];
const TRAVEL = 0.1;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={i} className="kc-word" style={{ "--d": i } as CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}

/** A small corner of a room, and a slow camera that pulls back until only the gift is lit. */
export function Keeping() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".kc-stage");
    const photo = section?.querySelector<HTMLElement>(".kc-photo");
    const dark = section?.querySelector<HTMLElement>(".kc-dark");
    const veil = section?.querySelector<HTMLElement>(".kc-veil");
    const dust = section?.querySelector<HTMLCanvasElement>(".kc-dust");
    const g = dust?.getContext("2d");
    if (!section || !stage || !photo || !dark || !veil || !dust || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const texts = Array.from(section.querySelectorAll<HTMLElement>(".kc-text"));

    let seed = 9;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const motes = Array.from({ length: 46 }, () => ({
      x: 600 + rand() * 520,
      y: 120 + rand() * 520,
      r: 0.8 + rand() * 2.2,
      speed: 0.3 + rand() * 0.7,
      phase: rand() * 6.28,
    }));

    let w = 0;
    let h = 0;
    let ratio = 1;
    let raf = 0;
    let shown = -1;
    let then = 0;
    let view = -1;

    const camera = (i: number, narrow: boolean) => {
      const k = KEYS[i]!;
      const cover = Math.max(w / W, h / H);
      return {
        px: k.px,
        py: k.py,
        sx: k.sx,
        sy: narrow ? k.ny : k.sy,
        scale: narrow ? w / k.span : cover * k.zoom,
      };
    };

    const paint = (p: number, t: number, top: number) => {
      const narrow = w / h < 1;
      let at = 0;
      for (const move of MOVES) at += smooth(clamp((p - move) / TRAVEL));
      const k = Math.min(2, Math.floor(at));
      const u = at - k;
      const a = camera(k, narrow);
      const b = camera(k + 1, narrow);
      const scale = Math.exp(mix(Math.log(a.scale), Math.log(b.scale), u));
      const px = mix(a.px, b.px, u);
      const py = mix(a.py, b.py, u);
      let tx = mix(a.sx, b.sx, u) * w - px * scale;
      let ty = mix(a.sy, b.sy, u) * h - py * scale;
      tx = Math.min(0, Math.max(w - W * scale, tx));
      ty = H * scale >= h ? Math.min(0, Math.max(h - H * scale, ty)) : h - H * scale;
      photo.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;

      // as the camera finishes pulling back the room goes dark around the gift
      const night = smooth(clamp(at - 2));
      const bx = tx + 855 * scale;
      const by = ty + 430 * scale;
      dark.style.opacity = String(night);
      dark.style.background = `radial-gradient(circle at ${bx}px ${by}px, rgb(20 9 6 / 0) ${210 * scale}px, rgb(20 9 6 / 0.94) ${560 * scale}px)`;

      // arriving from the burgundy: the lamp comes on as the page settles
      const reveal = clamp((window.innerHeight - top) / h);
      const lit = smooth(clamp((reveal - 0.3) / 0.65));
      // a click, a flicker, then the lamp holds and its light widens over the room
      const spark = clamp((reveal - 0.16) / 0.08);
      const flicker = spark < 1 ? (Math.sin(spark * 40) > 0.2 ? spark : spark * 0.2) : 1;
      const lx = w * (narrow ? 0.8 : 0.8);
      const ly = h * (narrow ? 0.45 : 0.3);
      const reach = Math.hypot(w, h) * 1.1;
      const hole = 40 + lit * reach;
      veil.style.background = `radial-gradient(circle at ${lx}px ${ly}px, rgb(255 214 150 / ${0.55 * flicker}) 0, rgb(255 190 110 / ${0.28 * flicker}) ${hole * 0.12}px, rgb(20 10 6 / 0) ${hole * 0.45}px, rgb(20 10 6 / 0) ${hole}px, #140a06 ${hole * 1.5}px)`;
      veil.style.opacity = "1";
      stage.style.setProperty("--edge", `${(1 - clamp(reveal * 1.4)) * 30}%`);

      const now = Math.round(at);
      photo.toggleAttribute("data-write", Math.abs(at - 1) < 0.3 && lit > 0.9);
      const settled = Math.abs(at - now) < 0.3 && lit > 0.9;
      texts.forEach((el, i) => el.toggleAttribute("data-on", settled && i === now));
      if (settled && now !== view) view = now;

      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter";
      for (const m of motes) {
        const rise = (m.y - t * 6 * m.speed) % 700;
        const y = ty + (rise < 0 ? rise + 700 : rise) * scale;
        const x = tx + (m.x + Math.sin(t * 0.4 * m.speed + m.phase) * 14) * scale;
        const r = m.r * 4 * Math.max(0.8, scale * 0.7);
        const alpha = (0.18 + 0.32 * Math.abs(Math.sin(t * m.speed + m.phase))) * (1 - night * 0.4);
        const light = g.createRadialGradient(x, y, 0, x, y, r);
        light.addColorStop(0, `rgba(255,226,170,${alpha})`);
        light.addColorStop(1, "rgba(255,190,120,0)");
        g.fillStyle = light;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      g.globalCompositeOperation = "source-over";
    };

    const tick = (time: number) => {
      const box = section.getBoundingClientRect();
      const q = reduce
        ? 1
        : clamp((window.innerHeight - h - box.top) / Math.max(1, box.height - h));
      const dt = Math.min(0.05, (time - (then || time)) / 1000);
      then = time;
      if (shown < 0) shown = q;
      const limit = dt / 5;
      shown =
        Math.abs(q - shown) < 0.0003
          ? q
          : shown + Math.max(-limit, Math.min(limit, (q - shown) * 0.09));
      paint(shown, reduce ? 0 : time / 1000, box.top);
      raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      dust.width = w * ratio;
      dust.height = h * ratio;
      paint(Math.max(0, shown), 0, section.getBoundingClientRect().top);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        then = 0;
        raf = requestAnimationFrame(tick);
      }
    });
    resize();
    io.observe(section);
    window.addEventListener("resize", resize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      <section ref={root} className="kc" aria-label="The art of keeping">
        <div className="kc-stage">
          <div className="kc-photo">
            <img
              className="kc-img"
              src={corner}
              width={W}
              height={H}
              alt="Một góc bàn buổi tối: hộp hoa mica, tấm thiệp để trống và vài cuốn sách dưới ánh đèn ấm"
            />
            <p className="kc-hand" aria-hidden="true">
              <span>Gửi bạn,</span>
              <span>một điều mình vẫn</span>
              <span>luôn muốn nói…</span>
            </p>
          </div>
          <canvas className="kc-dust" aria-hidden="true" />
          <span className="kc-scrim" aria-hidden="true" />
          <span className="kc-dark" aria-hidden="true" />
          <span className="kc-veil" aria-hidden="true" />

          {LINES.map((line, i) => (
            <div key={i} className={`kc-text${i === 3 ? " kc-text--last" : ""}`}>
              {i === 0 && (
                <h2 className="kc-title">
                  <em>The art of</em>
                  KEEPING
                </h2>
              )}
              <p>
                <Words text={line} />
              </p>
              {i === 3 && (
                <p className="kc-quote">
                  Some gifts are meant to be opened. Some are meant to be kept.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
      <div className="kc-dawn" aria-hidden="true" />
    </>
  );
}
