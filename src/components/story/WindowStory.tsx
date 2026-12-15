import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import dayPhoto from "@/assets/story/room-day.webp";
import duskPhoto from "@/assets/story/room-dusk.webp";
import giftPhoto from "@/assets/story/room-gift.webp";
import petal0 from "@/assets/story/petal-0.webp";
import petal1 from "@/assets/story/petal-1.webp";
import petal2 from "@/assets/story/petal-2.webp";

import { createRoom, type View } from "./roomShader";

const LINES = [
  { from: -1, to: 0.14, text: "Hoa tươi đẹp nhất vào ngày đầu tiên." },
  { from: 0.22, to: 0.43, text: "Rồi hoa nào cũng tàn." },
  { from: 0.49, to: 0.67, text: "Nhưng cảm xúc thì ở lại." },
];
const END = 0.86;

// where the three fallen petals rest in the evening photograph
const RESTING = [
  [0.571, 0.905],
  [0.688, 0.922],
  [0.733, 0.879],
] as const;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const span = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** One day at a window: the bouquet fades with the light, and morning brings what stays. */
export function WindowStory() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".ws-stage");
    const frame = section?.querySelector<HTMLElement>(".ws-frame");
    const scene = section?.querySelector<HTMLCanvasElement>(".ws-scene");
    const air = section?.querySelector<HTMLCanvasElement>(".ws-air");
    const g = air?.getContext("2d");
    if (!section || !stage || !frame || !scene || !air || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lines = Array.from(section.querySelectorAll<HTMLElement>(".ws-line"));
    const end = section.querySelector<HTMLElement>(".ws-end")!;

    let seed = 11;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const motes = Array.from({ length: 70 }, () => ({
      x: rand() - 0.5,
      y: rand(),
      phase: rand() * 6.28,
      speed: 0.35 + rand() * 0.65,
      r: 1 + rand() * 2.6,
    }));

    let draw: ReturnType<typeof createRoom> = null;
    let petals: HTMLImageElement[] = [];
    let w = 0;
    let h = 0;
    let fw = 0;
    let fh = 0;
    let ratio = 1;
    let view: View = { x: 0, y: 0, w: 1, h: 1 };
    let raf = 0;
    let shown = -1;
    let then = 0;
    let alive = true;

    const layout = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      const narrow = w / h < 1;
      // on a phone the picture sits low, wide enough for both gifts and the card
      fw = w;
      fh = narrow ? Math.min(h * 0.72, (w / 0.54) * (941 / 1672)) : h;
      frame.style.height = `${fh}px`;
      for (const canvas of [scene, air]) {
        canvas.width = Math.round(fw * ratio);
        canvas.height = Math.round(fh * ratio);
      }
      const shape = fw / fh;
      const photo = 1672 / 941;
      if (shape > photo) view = { x: 0, y: (1 - photo / shape) * 0.82, w: 1, h: photo / shape };
      else {
        const vw = shape / photo;
        view = { x: Math.max(0, Math.min(1 - vw, 0.71 - vw / 2)), y: 0, w: vw, h: 1 };
      }
      section.toggleAttribute("data-narrow", narrow);
    };

    const toScreen = (u: number, v: number) =>
      [((u - view.x) / view.w) * fw, ((v - view.y) / view.h) * fh] as const;

    const paint = (p: number, time: number) => {
      const evening = span(p, 0.14, 0.38);
      const night = span(p, 0.44, 0.56);
      const dawn = clamp((p - 0.66) / 0.2);
      draw?.({ evening, night, dawn: smooth(dawn), time }, view);

      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, fw, fh);
      const unit = fh / view.h;

      // petals let go one by one and come to rest where the evening photograph has them
      RESTING.forEach(([u, v], i) => {
        const t = clamp((p - 0.17 - i * 0.045) / 0.11);
        const img = petals[i];
        if (!img || t <= 0 || t >= 1) return;
        const [x, y] = toScreen(
          u + Math.sin(t * 9 + i * 2) * 0.014 * (1 - t),
          0.52 + (v - 0.52) * t * t,
        );
        const size = unit * 0.03;
        g.save();
        g.globalAlpha = Math.min(1, t * 5) * (1 - span(t, 0.86, 1));
        g.translate(x, y);
        g.rotate((1 - t) * 4 * (i % 2 ? 1 : -1));
        g.scale(1, 0.5 + 0.5 * Math.abs(Math.cos((1 - t) * 8)));
        g.drawImage(
          img,
          -size / 2,
          (-size * img.height) / img.width / 2,
          size,
          (size * img.height) / img.width,
        );
        g.restore();
      });

      // at night what the flowers meant drifts up as small warm lights
      const glow = span(p, 0.47, 0.57) * (1 - span(p, 0.76, 0.86));
      if (glow > 0) {
        g.globalCompositeOperation = "lighter";
        for (const m of motes) {
          const rise = (m.y + time * 0.035 * m.speed) % 1;
          const [x, y] = toScreen(
            0.625 + m.x * (0.14 + rise * 0.42) + Math.sin(time * m.speed + m.phase) * 0.012,
            0.8 - rise * 0.72,
          );
          const a =
            glow *
            Math.sin(Math.PI * rise) *
            (0.65 + 0.35 * Math.sin(time * 3 * m.speed + m.phase));
          const r = m.r * (unit / 700) * 5;
          const light = g.createRadialGradient(x, y, 0, x, y, r);
          light.addColorStop(0, `rgba(255,232,180,${a})`);
          light.addColorStop(0.3, `rgba(255,190,110,${a * 0.45})`);
          light.addColorStop(1, "rgba(255,170,90,0)");
          g.fillStyle = light;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        g.globalCompositeOperation = "source-over";
      }

      lines.forEach((line, i) => {
        const { from, to } = LINES[i]!;
        const words = line.children;
        const out = 1 - span(p, to - 0.04, to);
        for (let k = 0; k < words.length; k++) {
          // each word lights as the scroll reaches it
          const at = from + (k / words.length) * 0.08;
          const o = span(p, at, at + 0.035) * out;
          const word = words[k] as HTMLElement;
          word.style.opacity = String(o);
          word.style.translate = `0 ${(1 - o) * 0.4}em`;
        }
      });
      const last = span(p, END, END + 0.07);
      end.style.opacity = String(last);
      end.style.translate = `0 ${(1 - last) * 24}px`;
      end.style.pointerEvents = last > 0.6 ? "auto" : "none";
      section.toggleAttribute("data-night", night * (1 - span(dawn, 0.1, 0.45)) > 0.5);
    };

    const tick = (time: number) => {
      const rect = section.getBoundingClientRect();
      const q = reduce
        ? 1
        : clamp((window.innerHeight - h - rect.top) / Math.max(1, rect.height - h));
      const dt = Math.min(0.05, (time - (then || time)) / 1000);
      then = time;
      if (shown < 0) shown = q;
      // however hard the flick, the day takes about six seconds to pass
      const limit = dt / 6;
      shown =
        Math.abs(q - shown) < 0.0003
          ? q
          : shown + Math.max(-limit, Math.min(limit, (q - shown) * 0.09));
      paint(shown, reduce ? 0 : time / 1000);
      raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      layout();
      paint(Math.max(0, shown), 0);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        then = 0;
        raf = requestAnimationFrame(tick);
      }
    });

    Promise.all([dayPhoto, duskPhoto, giftPhoto, petal0, petal1, petal2].map(load))
      .then((images) => {
        if (!alive) return;
        petals = images.slice(3);
        layout();
        draw = createRoom(scene, images.slice(0, 3));
        // without WebGL the finished scene below the canvas is shown instead
        if (!draw) scene.hidden = true;
        io.observe(section);
        window.addEventListener("resize", resize);
      })
      .catch(() => {
        scene.hidden = true;
      });

    resize();
    return () => {
      alive = false;
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section ref={root} className="ws" aria-label="Một ngày bên cửa sổ">
      <div className="ws-stage">
        <div className="ws-frame">
          <img
            className="ws-still"
            src={dayPhoto}
            alt="Bó hoa trên bậu cửa sổ nhìn ra biển trong nắng sớm"
            fetchPriority="high"
          />
          <canvas className="ws-scene" aria-hidden="true" />
          <canvas className="ws-air" aria-hidden="true" />
        </div>
        <h1 className="sr-only">Our Story</h1>
        <div className="ws-text">
          {LINES.map((line) => (
            <p key={line.text} className="ws-line">
              {line.text.split(" ").map((word, i) => (
                <span key={i}>{word} </span>
              ))}
            </p>
          ))}
          <div className="ws-end">
            <p className="ws-brand">Made to Bloom</p>
            <p>Hoa sáp thơm, giữ một cảm xúc ở lại lâu hơn.</p>
            <Link to="/collection" className="btn-bloom">
              XEM BỘ SƯU TẬP
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
