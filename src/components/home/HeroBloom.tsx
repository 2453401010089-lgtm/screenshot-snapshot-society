import { useEffect, useRef } from "react";

import cardUrl from "@/assets/hero-card.webp";

/** Picture size, and the flowers (in picture pixels) that petals are cut from and that bloom in turn. */
const W = 860;
const H = 732;
const FLOWERS = [
  [460, 440],
  [360, 455],
  [565, 385],
  [290, 330],
  [470, 290],
  [425, 545],
  [265, 480],
  [685, 470],
  [500, 210],
  [385, 175],
  [130, 420],
  [745, 290],
] as const;

/** Spots inside real leaves of the picture: two green, one plum. */
const LEAVES = [
  [232, 155],
  [236, 232],
  [800, 376],
] as const;

const GATHER = 1900;
const BLOOM = 1500;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

interface Petal {
  sprite: number;
  angle: number;
  radius: number;
  tx: number;
  ty: number;
  size: number;
  delay: number;
  spin: number;
}

/** A petal-shaped cut of the real photo, so the flying petals carry its texture and colour. */
function cutPetal(img: HTMLImageElement, x: number, y: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (!g) return c;
  g.beginPath();
  g.moveTo(32, 2);
  g.bezierCurveTo(62, 14, 56, 52, 32, 62);
  g.bezierCurveTo(8, 52, 2, 14, 32, 2);
  g.clip();
  g.drawImage(img, x - 22, y - 22, 44, 44, 0, 0, 64, 64);
  const shade = g.createLinearGradient(8, 0, 56, 64);
  shade.addColorStop(0, "rgba(255,245,225,0.35)");
  shade.addColorStop(1, "rgba(80,30,10,0.3)");
  g.fillStyle = shade;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/** A pointed leaf with a midrib, coloured by the photographed leaf. */
function cutLeaf(img: HTMLImageElement, x: number, y: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (!g) return c;
  g.beginPath();
  g.moveTo(32, 1);
  g.quadraticCurveTo(58, 28, 32, 63);
  g.quadraticCurveTo(6, 28, 32, 1);
  g.clip();
  g.drawImage(img, x - 7, y - 7, 14, 14, 0, 0, 64, 64);
  g.strokeStyle = "rgba(255,240,200,0.45)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(32, 4);
  g.quadraticCurveTo(36, 32, 32, 62);
  g.stroke();
  return c;
}

/** Points that are actually covered by the card, where the petals gather. */
function targetPoints(img: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = 86;
  c.height = 73;
  const g = c.getContext("2d");
  const points: [number, number][] = [];
  if (!g) return points;
  g.drawImage(img, 0, 0, c.width, c.height);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if ((data[(y * c.width + x) * 4 + 3] ?? 0) > 200) points.push([x / c.width, y / c.height]);
  return points;
}

/** Petals swirl in, gather into the card, and the flowers open one after another. */
export function HeroBloom({ entered }: { entered: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    const picture = imgRef.current;
    const host = canvas?.parentElement;
    const g = canvas?.getContext("2d");
    if (!entered || !canvas || !card || !picture || !host || !g) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      card.style.opacity = "1";
      return;
    }

    let frame = 0;
    let start = 0;
    let visible = true;
    let cancelled = false;
    let sprites: HTMLCanvasElement[] = [];
    let leaves: HTMLCanvasElement[] = [];
    let petals: Petal[] = [];

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = host.clientWidth * ratio;
      canvas.height = host.clientHeight * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (sprite: number, x: number, y: number, size: number, rot: number, alpha: number, leaf = false) => {
      const s = (leaf ? leaves : sprites)[sprite];
      if (!s || alpha <= 0.01) return;
      g.save();
      g.globalAlpha = alpha;
      g.translate(x, y);
      g.rotate(rot);
      g.scale(Math.max(0.2, Math.abs(Math.cos(rot * 1.7))), 1); // petals flip as they fly
      g.drawImage(s, -size / 2, -size / 2, size, size);
      g.restore();
    };

    const setMask = (t: number) => {
      const mask =
        t >= 1
          ? ""
          : FLOWERS.map(([x, y], i) => {
              const r = ease((t - i * 0.05) / 0.45) * 34;
              return `radial-gradient(circle at ${(x / W) * 100}% ${(y / H) * 100}%, #000 ${r * 0.7}%, transparent ${r}%)`;
            }).join(",") +
            `,linear-gradient(rgb(0 0 0 / ${ease((t - 0.55) / 0.45)}), rgb(0 0 0 / ${ease((t - 0.55) / 0.45)}))`;
      card.style.maskImage = mask;
      card.style.setProperty("-webkit-mask-image", mask);
    };

    const tick = (now: number) => {
      frame = 0;
      if (cancelled) return;
      if (!start) start = now;
      const time = now - start;
      const w = host.clientWidth;
      const h = host.clientHeight;
      const box = card.getBoundingClientRect();
      const origin = host.getBoundingClientRect();
      const left = box.left - origin.left;
      const top = box.top - origin.top;
      const cx = left + box.width / 2;
      const cy = top + box.height / 2;
      const leave = clamp(window.scrollY / (window.innerHeight * 0.75));
      g.clearRect(0, 0, w, h);

      const bloom = clamp((time - GATHER * 0.85) / BLOOM);
      card.style.opacity = String((bloom > 0 ? 1 : 0) * (1 - ease(leave * 1.3)));
      setMask(bloom);

      // A warm burst of light at the moment the card appears.
      const flash = 1 - Math.abs(time - GATHER) / 550;
      if (flash > 0) {
        const light = g.createRadialGradient(cx, cy, 0, cx, cy, box.width * 0.8);
        light.addColorStop(0, `rgba(255,232,185,${0.85 * flash})`);
        light.addColorStop(1, "rgba(255,232,185,0)");
        g.fillStyle = light;
        g.fillRect(0, 0, w, h);
      }

      petals.forEach((p, i) => {
        const x = left + p.tx * box.width;
        const y = top + p.ty * box.height;
        const dx = x - cx || 1;
        const dy = y - cy || 1;
        const k = ease((time - p.delay) / (GATHER - p.delay));
        const out = ease((time - GATHER) / 1200);
        if (leave > 0.02 && time > GATHER) {
          // Scrolling on: the card breaks back into petals that drift away.
          const d = ease(leave);
          draw(
            p.sprite,
            x + dx * d * 2.4,
            y + dy * d * 1.6 - d * 160,
            p.size,
            p.spin * (1 + d * 3),
            Math.min(1, leave * 5) * (1 - leave),
          );
        } else if (time < GATHER) {
          const a = p.angle + k * 3.6;
          const r = p.radius * Math.max(w, h) * (1 - k);
          draw(
            p.sprite,
            x + Math.cos(a) * r,
            y + Math.sin(a) * r * 0.7,
            p.size * (1 + (1 - k) * (i % 6 === 0 ? 2.2 : 0.4)),
            p.spin + k * 9,
            clamp((time - p.delay) / 300),
          );
        } else if (out < 1) {
          const push = (i % 3) + 1;
          draw(p.sprite, x + dx * out * push * 0.5, y + dy * out * push * 0.4 + out * out * 60, p.size, p.spin + out * 4, 1 - out);
        }
      });

      // Petals and leaves keep falling afterwards, fading in gently.
      if (time > GATHER + 800) {
        const count = w < 768 ? 14 : 28;
        const appear = clamp((time - GATHER - 800) / 1500) * (1 - leave);
        for (let i = 0; i < count; i++) {
          const leaf = i % 3 === 1;
          const fall = (time / (9000 + (i % 9) * 900) + i * 0.137) % 1;
          const x = ((i * 0.618 + 0.05) % 1) * w + Math.sin(time / 1400 + i) * 36;
          const size = 14 + (i % 4) * 6 + (leaf ? 8 : 0);
          // Fainter over the words on the left, so they stay readable.
          const overText = x < w * 0.45 && w >= 768 ? 0.6 : 0.9;
          draw(i % (leaf ? leaves.length : sprites.length), x, fall * (h + 80) - 40, size, time / (1300 + (i % 5) * 180) + i, overText * appear, leaf);
        }
      }
      if (visible) frame = requestAnimationFrame(tick);
    };

    const onPointer = (e: PointerEvent) => {
      card.style.setProperty("--rx", `${(0.5 - e.clientY / window.innerHeight) * 9}deg`);
      card.style.setProperty("--ry", `${(e.clientX / window.innerWidth - 0.5) * 14}deg`);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible && !frame && petals.length) frame = requestAnimationFrame(tick);
    });

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      sprites = FLOWERS.map(([x, y]) => cutPetal(img, x, y));
      leaves = LEAVES.map(([x, y]) => cutLeaf(img, x, y));
      const points = targetPoints(img);
      const count = window.innerWidth < 768 ? 110 : 220;
      petals = Array.from({ length: count }, (_, i) => {
        const [tx, ty] = points[Math.floor(Math.random() * points.length)] ?? [0.5, 0.5];
        return {
          sprite: i % sprites.length,
          tx,
          ty,
          angle: Math.random() * Math.PI * 2,
          radius: 0.45 + Math.random() * 0.6,
          size: 12 + Math.random() * 22,
          delay: Math.random() * 600,
          spin: Math.random() * 6,
        };
      });
      resize();
      // Scrolled past already (e.g. coming back to the page): skip straight to the finished card.
      if (window.scrollY > window.innerHeight * 0.3) start = performance.now() - 8000;
      frame = requestAnimationFrame(tick);
      io.observe(host);
    };
    img.onerror = () => {
      card.style.opacity = "1";
    };
    img.src = cardUrl;

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [entered]);

  return (
    <>
      <div className="gh-hero-card">
        <div ref={cardRef} className="gh-hero-tilt">
          <img
            ref={imgRef}
            src={cardUrl}
            alt="Thiệp hoa phong bì với hoa tông cam vàng"
            width={W}
            height={H}
          />
        </div>
      </div>
      <canvas ref={canvasRef} className="gh-hero-petals" aria-hidden="true" />
    </>
  );
}
