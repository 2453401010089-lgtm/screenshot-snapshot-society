import { useEffect, useRef } from "react";

import bed from "@/assets/story/bloom-bed.webp";

const WINE = "#3a0e1b";
const LINES = ["OUR", "STORY"];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The cover: flowers seen through the title, then we fly through the letter T into the garden. */
export function StoryCover() {
  const root = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const canvas = canvasRef.current;
    const stage = canvas?.parentElement;
    const g = canvas?.getContext("2d");
    if (!section || !canvas || !stage || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let size = 0;
    let ratio = 1;
    let raf = 0;
    let shown = -1;
    let last = -1;
    let then = 0;
    let family = "serif";

    const font = () => `${size}px ${family}`;

    const layout = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      family = getComputedStyle(section).getPropertyValue("--font-display").trim() || "serif";
      g.font = `100px ${family}`;
      size = Math.min((w * 0.86 * 100) / g.measureText("STORY").width, h * 0.33);
      last = -1;
    };

    const draw = (q: number) => {
      const t = smooth(clamp((q - 0.04) / 0.74));
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.clearRect(0, 0, w, h);
      section.style.setProperty("--intro", String(1 - smooth(clamp(q / 0.14))));
      // the garden sinks back into the wine colour, where the next chapter begins
      section.style.setProperty("--dim", String(smooth(clamp((q - 0.84) / 0.16))));
      section.style.setProperty("--zoom", String(mix(1.14, 1, smooth(clamp(q / 0.9)))));
      if (t >= 1) return;

      g.font = font();
      const lineGap = size * 0.98;
      const first = h * 0.43 - lineGap / 2;
      const second = first + lineGap;
      // the upright of the T is the doorway we fly through
      const left = w / 2 - g.measureText("STORY").width / 2;
      const px = left + g.measureText("S").width + g.measureText("T").width / 2;
      const py = second + size * 0.04;
      // wide enough for that one stroke to fill the screen; an even-feeling speed needs an exponent
      const scale = Math.pow((w * 1.6) / (size * 0.1), t);
      const centre = smooth(clamp(t / 0.6));

      g.fillStyle = WINE;
      g.fillRect(0, 0, w, h);
      g.translate(mix(px, w / 2, centre), mix(py, h / 2, centre));
      g.scale(scale, scale);
      g.translate(-px, -py);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      // a fine gold edge, then the letters are cut out of the wall of colour
      g.strokeStyle = "#d9b47c";
      // the edge stays a hairline on screen, however close we get
      g.lineWidth = size * 0.022 + 2 * Math.min(size * 0.006, 4 / scale);
      LINES.forEach((line, i) => g.strokeText(line, w / 2, i ? second : first));
      g.globalCompositeOperation = "destination-out";
      g.lineWidth = size * 0.022;
      LINES.forEach((line, i) => {
        g.strokeText(line, w / 2, i ? second : first);
        g.fillText(line, w / 2, i ? second : first);
      });
      canvas.style.opacity = String(1 - smooth(clamp((t - 0.92) / 0.08)));
    };

    const tick = (time: number) => {
      const rect = section.getBoundingClientRect();
      const q = reduce
        ? 0
        : clamp((window.innerHeight - h - rect.top) / Math.max(1, rect.height - h));
      const dt = Math.min(0.05, (time - (then || time)) / 1000);
      then = time;
      if (shown < 0) shown = q;
      // a top speed, so a quick flick still plays the flight through (about 2.5s)
      const limit = dt / 2.5;
      shown =
        Math.abs(q - shown) < 0.0004
          ? q
          : shown + Math.max(-limit, Math.min(limit, (q - shown) * 0.12));
      if (Math.abs(shown - last) > 0.0002) {
        last = shown;
        draw(shown);
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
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
    start();
    // the title is measured again once the display font has arrived
    void document.fonts?.load('100px "Prata"').then(start, () => undefined);
    io.observe(section);
    window.addEventListener("resize", start);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", start);
    };
  }, []);

  return (
    <section ref={root} className="sc" aria-labelledby="os-title">
      <div className="sc-stage">
        <img
          className="sc-bed"
          src={bed}
          alt="Thảm hoa sáp nhiều loài, nhiều sắc"
          fetchPriority="high"
        />
        <div className="sc-shade" aria-hidden="true" />
        <canvas ref={canvasRef} className="sc-wall" aria-hidden="true" />
        <h1 id="os-title" className="sr-only">
          OUR STORY
        </h1>
        <div className="sc-intro">
          <p>
            MADE TO BLOOM tạo nên những đóa hoa sáp thơm, được đặt trong thiệp và những thiết kế
            mica, dành cho những cảm xúc mà ta muốn giữ lại lâu hơn.
          </p>
          <span aria-hidden="true">Cuộn để bước vào ↓</span>
        </div>
      </div>
    </section>
  );
}
