import { useEffect, useRef } from "react";

import fresh from "@/assets/story/bouquet-fresh.webp";
import wilted from "@/assets/story/bouquet-wilted.webp";
import keepBox from "@/assets/story/keep-box.webp";
import keepCard from "@/assets/story/keep-card.webp";
import petal0 from "@/assets/story/petal-0.webp";
import petal1 from "@/assets/story/petal-1.webp";
import petal2 from "@/assets/story/petal-2.webp";
import petal3 from "@/assets/story/petal-3.webp";

const BITS = import.meta.glob<string>(
  "@/assets/collection/bits/b{00,01,02,03,07,08,11,12,18,40,48,53,57,60}.webp",
  { eager: true, query: "?url", import: "default" },
);

// each line of the script holds the stage for one stretch of the scroll
const LINES = [
  { from: -1, to: 0.13, text: "Hoa tươi đẹp nhất vào ngày đầu tiên." },
  {
    from: 0.16,
    to: 0.34,
    text: "Rồi cánh mềm đi, màu nhạt đi, và một chiều nào đó, bó hoa không còn nữa.",
  },
  { from: 0.36, to: 0.43, text: "Nhưng có những điều không biến mất cùng một đóa hoa." },
  { from: 0.45, to: 0.54, text: "Nếu cảm xúc còn ở lại, tại sao bó hoa phải ra đi?", big: true },
  { from: 0.57, to: 0.72, text: "Câu trả lời của chúng mình là hoa sáp." },
  { from: 0.9, to: 2, text: "Not just a flower, but a feeling that remains.", big: true },
];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const span = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const load = (src: string) => {
  const img = new Image();
  img.src = src;
  return img;
};
const ready = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

/** A fresh bouquet fades, blooms again in wax, and its flowers move into what we make. */
export function BeyondBloom() {
  const root = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const canvas = canvasRef.current;
    const stage = canvas?.parentElement;
    const g = canvas?.getContext("2d");
    if (!section || !canvas || !stage || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const captions = Array.from(stage.querySelectorAll<HTMLElement>(".bb-line"));

    const alive = load(fresh);
    const dry = load(wilted);
    const box = load(keepBox);
    const card = load(keepCard);
    const petals = [petal0, petal1, petal2, petal3].map(load);
    const bits = Object.values(BITS).map(load);

    // two sheets to blend the bouquet on, so no green ever shows through the dry one
    const sheet = document.createElement("canvas");
    const under = document.createElement("canvas");
    const sg = sheet.getContext("2d")!;
    const ug = under.getContext("2d")!;

    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const flight = Array.from({ length: 54 }, (_, i) => ({
      bit: i % bits.length,
      fx: rand() - 0.5,
      fy: rand() - 0.5,
      tx: rand() - 0.5,
      ty: rand() - 0.5,
      delay: rand() * 0.45,
      spin: (rand() - 0.5) * 5,
      lift: rand(),
      size: 0.55 + rand() * 0.6,
    }));

    let w = 0;
    let h = 0;
    let ratio = 1;
    let raf = 0;
    let shown = -1;
    let last = -1;
    let then = 0;

    const layout = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      last = -1;
    };

    /** the bouquet: dry above `edge`, fresh below it */
    const bouquet = (edge: number, glow: number) => {
      if (!ready(alive) || !ready(dry)) return false;
      const W = alive.naturalWidth;
      const H = alive.naturalHeight;
      if (sheet.width !== W) {
        sheet.width = under.width = W;
        sheet.height = under.height = H;
      }
      const soft = 0.16;
      const fade = (c: CanvasRenderingContext2D, top: number, bottom: number) => {
        const grad = c.createLinearGradient(0, (edge - soft) * H, 0, (edge + soft) * H);
        grad.addColorStop(0, `rgba(0,0,0,${top})`);
        grad.addColorStop(1, `rgba(0,0,0,${bottom})`);
        c.globalCompositeOperation = "destination-in";
        c.fillStyle = grad;
        c.fillRect(0, 0, W, H);
      };
      sg.globalCompositeOperation = "source-over";
      sg.clearRect(0, 0, W, H);
      sg.drawImage(dry, 0, 0);
      fade(sg, 1, 0);
      ug.globalCompositeOperation = "source-over";
      ug.clearRect(0, 0, W, H);
      ug.drawImage(alive, 0, 0);
      fade(ug, 0, 1);
      sg.globalCompositeOperation = "lighter";
      sg.drawImage(under, 0, 0);
      if (glow > 0) {
        // the warm light that carries the flowers back
        const band = sg.createLinearGradient(0, (edge - 0.14) * H, 0, (edge + 0.14) * H);
        band.addColorStop(0, "rgba(255,214,140,0)");
        band.addColorStop(0.5, `rgba(255,226,165,${0.85 * glow})`);
        band.addColorStop(1, "rgba(255,214,140,0)");
        sg.globalCompositeOperation = "source-atop";
        sg.fillStyle = band;
        sg.fillRect(0, 0, W, H);
      }
      return true;
    };

    const draw = (p: number) => {
      const appear = span(p, -0.04, 0.07);
      const wilt = span(p, 0.13, 0.35);
      const revive = span(p, 0.56, 0.7);
      const fly = clamp((p - 0.73) / 0.18);
      const wash = span(p, 0.73, 0.86);
      const arrive = span(p, 0.8, 0.9);
      const edge = revive > 0 ? mix(1.2, -0.2, revive) : mix(-0.2, 1.2, wilt);
      const dryness = wilt * (1 - revive);

      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.fillStyle = "#3a0e1b";
      g.fillRect(0, 0, w, h);

      // a pool of light that cools while the flowers fade, and warms as they return
      const r = Math.max(w, h) * 0.55;
      const pool = g.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, r);
      const warm = 1 - dryness;
      pool.addColorStop(
        0,
        `rgba(${mix(96, 150, warm)},${mix(62, 58, warm)},${mix(78, 66, warm)},${0.75 * appear})`,
      );
      pool.addColorStop(1, "rgba(58,14,27,0)");
      g.fillStyle = pool;
      g.fillRect(0, 0, w, h);

      // cream spreads out from the heart of the bouquet
      if (wash > 0) {
        const reach = wash * Math.hypot(w, h) * 1.1;
        const cream = g.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, Math.max(1, reach));
        cream.addColorStop(0, "#ddcabc");
        cream.addColorStop(0.62, "#ddcabc");
        cream.addColorStop(1, "rgba(221,202,188,0)");
        g.globalAlpha = Math.min(1, wash * 3);
        g.fillStyle = cream;
        g.fillRect(0, 0, w, h);
        g.globalAlpha = 1;
        if (wash >= 1) {
          g.fillStyle = "#ddcabc";
          g.fillRect(0, 0, w, h);
        }
      }

      const narrow = w / h < 0.95;
      const bh = Math.min(h * 0.74, w * 1.05);
      const bw = bh * (887 / 1025);
      const bx = w / 2;
      const by = h * 0.41 + (1 - appear) * h * 0.08;
      const rest = 1 - span(p, 0.73, 0.83);
      if (rest > 0 && bouquet(edge, Math.sin(Math.PI * revive))) {
        g.save();
        g.globalAlpha = appear * rest;
        // it sags a little, and stands up again
        g.translate(bx, by + bh / 2);
        g.rotate(0.018 * dryness);
        g.scale(1 - 0.012 * dryness, 1 - 0.035 * dryness);
        g.drawImage(sheet, -bw / 2, -bh, bw, bh);
        g.restore();
      }

      // petals let go and come to rest at the foot of the bouquet
      petals.forEach((img, i) => {
        const t = span(p, 0.19 + i * 0.03, 0.34 + i * 0.03);
        if (!t || !ready(img)) return;
        const side = [-0.34, -0.27, 0.22, 0.37][i]!;
        const size = bh * 0.05;
        g.save();
        g.globalAlpha = Math.min(1, t * 3) * (1 - span(p, 0.56, 0.66));
        g.translate(
          bx + bw * side + Math.sin(t * 7 + i) * bw * 0.05 * (1 - t),
          mix(by - bh * 0.08, by + bh * (0.4 + (i % 2) * 0.06), t * t * 0.6 + t * 0.4),
        );
        g.rotate((1 - t) * (i % 2 ? 3 : -3));
        g.drawImage(
          img,
          -size / 2,
          (-size * img.naturalHeight) / img.naturalWidth / 2,
          size,
          (size * img.naturalHeight) / img.naturalWidth,
        );
        g.restore();
      });

      // what we make: the card and the mica box
      const boxH = narrow ? Math.min(h * 0.58, w * 1.15) : h * 0.82;
      const boxW = boxH * (1084 / 1451);
      const boxX = narrow ? w * 0.56 : w * 0.62;
      const boxY = narrow ? h * 0.33 : h * 0.42;
      const cardW = narrow ? w * 0.5 : Math.min(w * 0.25, h * 0.52);
      const cardX = narrow ? w * 0.34 : w * 0.34;
      const cardY = narrow ? h * 0.6 : h * 0.47;
      if (arrive > 0) {
        g.globalAlpha = arrive;
        const lift = (1 - arrive) * h * 0.04;
        if (ready(box)) g.drawImage(box, boxX - boxW / 2, boxY - boxH / 2 + lift, boxW, boxH);
        if (ready(card)) {
          const ch = (cardW * card.naturalHeight) / card.naturalWidth;
          g.save();
          g.shadowColor = "rgba(90,50,30,0.35)";
          g.shadowBlur = 34;
          g.shadowOffsetY = 18;
          g.drawImage(card, cardX - cardW / 2, cardY - ch / 2 + lift, cardW, ch);
          g.restore();
        }
        g.globalAlpha = 1;
      }

      // the wax blooms rise from the bouquet and settle into both
      if (fly > 0 && fly < 1) {
        flight.forEach((f, i) => {
          const img = bits[f.bit]!;
          const t = smooth(clamp((fly - f.delay) / 0.55));
          if (t >= 1 || !ready(img)) return;
          const toBox = i % 2 === 0;
          const sx = bx + f.fx * bw * 0.6;
          const sy = by - bh * 0.1 + f.fy * bh * 0.4;
          const ex = toBox ? boxX + f.tx * boxW * 0.4 : cardX + f.tx * cardW * 0.6;
          const ey = toBox ? boxY + f.ty * boxH * 0.3 : cardY + f.ty * cardW * 0.35;
          const arc = Math.sin(Math.PI * t);
          const x = mix(sx, ex, t) + arc * f.fx * w * 0.35;
          const y = mix(sy, ey, t) - arc * h * (0.08 + f.lift * 0.26);
          const size = bh * 0.11 * f.size * (1 + arc * 0.45) * (1 - span(t, 0.78, 1));
          g.save();
          g.globalAlpha = clamp((fly - f.delay * 0.6) / 0.08);
          g.translate(x, y);
          g.rotate(f.spin * t);
          g.shadowColor = "rgba(30,5,10,0.3)";
          g.shadowBlur = 12;
          g.shadowOffsetY = 8;
          const k = size / Math.max(img.naturalWidth, img.naturalHeight);
          g.drawImage(
            img,
            (-img.naturalWidth * k) / 2,
            (-img.naturalHeight * k) / 2,
            img.naturalWidth * k,
            img.naturalHeight * k,
          );
          g.restore();
        });
      }

      captions.forEach((el, i) => {
        const line = LINES[i]!;
        const o = span(p, line.from, line.from + 0.035) * (1 - span(p, line.to - 0.035, line.to));
        el.style.opacity = String(o);
        el.style.translate = `0 ${(1 - o) * 14}px`;
      });
      section.toggleAttribute("data-cream", wash > 0.55);
    };

    const tick = (time: number) => {
      const rect = section.getBoundingClientRect();
      const q = reduce
        ? 1
        : clamp((window.innerHeight - h - rect.top) / Math.max(1, rect.height - h));
      const dt = Math.min(0.05, (time - (then || time)) / 1000);
      then = time;
      if (shown < 0) shown = q;
      // never faster than about six seconds end to end, however hard the flick
      const limit = dt / 6;
      shown =
        Math.abs(q - shown) < 0.0004
          ? q
          : shown + Math.max(-limit, Math.min(limit, (q - shown) * 0.09));
      // redraw while pictures are still arriving, then only when the scroll moves
      if (Math.abs(shown - last) > 0.0001 || !ready(box) || !ready(alive)) {
        last = shown;
        draw(shown);
      }
      raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      layout();
      draw(Math.max(0, shown));
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        then = 0;
        last = -1;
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
    <section ref={root} className="bb" aria-label="Beyond the bloom">
      <div className="bb-stage">
        <canvas
          ref={canvasRef}
          className="bb-canvas"
          role="img"
          aria-label="Một bó hoa tươi héo dần, nở lại thành hoa sáp, rồi bay vào thiệp hoa và hộp mica"
        />
        <p className="bb-kicker">Beyond the Bloom</p>
        {LINES.map((line) => (
          <p key={line.text} className={line.big ? "bb-line bb-line--big" : "bb-line"}>
            {line.text}
          </p>
        ))}
      </div>
    </section>
  );
}
