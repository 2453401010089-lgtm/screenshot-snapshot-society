import { useEffect, useRef } from "react";

import card from "@/assets/story/touch-card.webp";
import bride from "@/assets/story/touch-bride.webp";
import cake from "@/assets/story/touch-cake.webp";
import candle from "@/assets/story/touch-candle.webp";
import grad from "@/assets/story/touch-grad.webp";
import picnic from "@/assets/story/touch-picnic.webp";
import hydrangea from "@/assets/story/touch-fl-hydrangea-r.webp";
import lily from "@/assets/story/touch-fl-lily-r.webp";
import rose from "@/assets/story/touch-fl-rose-r.webp";
import sunflower from "@/assets/story/touch-fl-sunflower-r.webp";
import tulip from "@/assets/story/touch-fl-tulip-r.webp";

import petal0 from "@/assets/story/petal-0.webp";
import petal1 from "@/assets/story/petal-1.webp";
import petal2 from "@/assets/story/petal-2.webp";
import leaf1 from "@/assets/story/leaf-01.webp";
import leaf4 from "@/assets/story/leaf-04.webp";

import { QrMotif } from "./StoryBook";

// petals and leaves that drift across the bridge from the dark Keeping scene into morning:
// [image, size (rem), start delay (0-0.4), height (% of bridge), spin direction]
const DRIFT = [
  [petal0, 3.4, 0, 18, 1],
  [leaf1, 2.6, 0.06, 36, -1],
  [petal1, 4.2, 0.1, 58, 1],
  [petal2, 2.8, 0.16, 28, -1],
  [leaf4, 3, 0.2, 72, 1],
  [petal0, 2.4, 0.26, 46, -1],
  [petal2, 3.8, 0.32, 20, 1],
  [petal1, 2.2, 0.38, 64, -1],
] as const;

// moments that fly out of the QR: [photo, x, y (in card heights from its centre), tilt, size, phone x, phone y]
const MOMENTS = [
  [candle, -0.98, -0.26, -9, 0.4, -0.5, -0.56],
  [picnic, 0.98, -0.3, 7, 0.42, 0.5, -0.58],
  [cake, -0.74, 0.3, 6, 0.38, -0.5, 0.6],
  [bride, 0.74, 0.3, -8, 0.38, 0.5, 0.62],
  [grad, 0.56, 0.0, 4, 0.3, 0, -0.74],
] as const;

// flowers placed in a little 3-D space around the card:
// [image (already tilted), x, y, z (towards the camera), width, blur px]; all in card heights
const FLOWERS = [
  [rose, 0.74, -0.4, 0.45, 0.45, 1.5],
  [tulip, -0.78, 0.24, 0.3, 0.81, 0.6],
  [sunflower, 0.92, 0.5, 0.95, 0.74, 8],
  [lily, -0.68, -0.2, -0.5, 0.55, 3],
  [hydrangea, 0.55, 0.1, -0.8, 0.565, 5],
] as const;

// small lights that burst out together with the photos
const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 3) * 0.25;
  const d = 0.55 + ((i * 37) % 10) / 14;
  return [Math.cos(a) * d, Math.sin(a) * d * 0.85, 0.05 + (i % 4) * 0.025] as const;
});

const STEPS = [0.16, 0.38, 0.62];
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** One card, three personal touches: handwriting, a message, a QR that opens memories. */
export function Touch() {
  const root = useRef<HTMLElement | null>(null);

  const bridge = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".tt-stage");
    const strip = bridge.current;
    if (!section || !stage || !strip) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bits = Array.from(strip.querySelectorAll<HTMLElement>(".tt-bp"));
    let raf = 0;
    let step = -1;
    const live = new Set<Element>();
    const tick = () => {
      const box = section.getBoundingClientRect();
      const h = stage.clientHeight;
      const q = reduce
        ? 1
        : clamp((window.innerHeight - h - box.top) / Math.max(1, box.height - h));
      const next = STEPS.filter((s) => q > s).length;
      if (next !== step) {
        step = next;
        section.dataset["step"] = String(next);
      }
      if (!reduce) {
        const r = strip.getBoundingClientRect();
        const b = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height));
        strip.style.setProperty("--b", b.toFixed(4));
        bits.forEach((el, i) => {
          const [, , delay, y, dir] = DRIFT[i]!;
          const p = clamp((b - delay) / 0.55);
          const x = -12 + 124 * p;
          const wob = Math.sin(p * Math.PI * 2 + i) * 6;
          el.style.opacity = String(Math.sin(p * Math.PI) ** 0.6);
          el.style.transform = `translate3d(${x}vw, calc(${y + wob}cqh), 0) rotate(${dir * p * 300}deg)`;
        });
      }
      if (live.size) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target)));
      cancelAnimationFrame(raf);
      if (live.size) raf = requestAnimationFrame(tick);
    });
    io.observe(section);
    io.observe(strip);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={bridge} className="tt-bridge" aria-hidden="true">
        <span className="tt-bridge-sun" />
        {DRIFT.map(([src, size], i) => (
          <img
            key={i}
            className="tt-bp"
            src={src}
            alt=""
            style={{ "--w": `${size}rem` } as React.CSSProperties}
          />
        ))}
      </div>
      <section ref={root} className="tt" data-step="0" aria-labelledby="tt-title">
        <div className="tt-stage">
          <span className="tt-sky tt-sky--a" aria-hidden="true" />
          <span className="tt-sky tt-sky--b" aria-hidden="true" />
          <span className="tt-glow" aria-hidden="true" />

          <div className="tt-cam" aria-hidden="true">
            <div className="tt-world">
              <div className="tt-floor">
                <i className="tt-floor-a" />
                <i className="tt-floor-b" />
                <i className="tt-shadow" />
                <i className="tt-contact" />
              </div>
              {FLOWERS.map(([src, x, y, z, w, blur], i) => (
                <div
                  key={i}
                  className="tt-fl"
                  style={
                    {
                      "--x": x,
                      "--y": y,
                      "--z": z,
                      "--w": w,
                      "--bl": `${blur}px`,
                    } as React.CSSProperties
                  }
                >
                  <div className="tt-bill">
                    <img src={src} alt="" />
                  </div>
                </div>
              ))}
              <div className="tt-card">
                <div className="tt-face tt-front">
                  <img src={card} alt="" />
                  <p className="tt-hand">
                    <span>Chúc bạn một ngày</span>
                    <span>thật dịu dàng,</span>
                    <span>mình luôn ở đây.</span>
                  </p>
                </div>
                <div className="tt-face tt-back">
                  <img src={card} alt="" />
                  <div className="tt-paper">
                    <span className="tt-qr">
                      <QrMotif />
                    </span>
                    <span className="tt-scan">QR MEMORY</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="tt-moments" aria-hidden="true">
            <span className="tt-bloom" />
            {SPARKS.map(([x, y, s], i) => (
              <i
                key={`s${i}`}
                className="tt-spark"
                style={{ "--x": x, "--y": y, "--s": s, "--i": i } as React.CSSProperties}
              />
            ))}
            {MOMENTS.map(([src, x, y, tilt, size, px, py], i) => (
              <figure
                key={i}
                className="tt-moment"
                style={
                  {
                    "--dx": x,
                    "--dy": y,
                    "--px": px,
                    "--py": py,
                    "--r": `${tilt}deg`,
                    "--s": size,
                    "--i": i,
                  } as React.CSSProperties
                }
              >
                <img src={src} alt="" loading="lazy" />
              </figure>
            ))}
          </div>

          <div className="tt-copy">
            <h2 id="tt-title" className="tt-title">
              <span className="tt-t tt-t--a">A TOUCH OF YOU</span>
              <span className="tt-t tt-t--b" aria-hidden="true">
                A TOUCH OF YOU
              </span>
            </h2>
            <div className="tt-words">
              <p className="tt-p" data-at="0">
                Có những điều chỉ riêng bạn mới biết cách nói. Một lời nhắn dành cho người thương,
                một câu chúc chưa từng nói thành lời, hay một kỷ niệm mà bạn muốn người ấy có thể
                tìm lại bất cứ lúc nào.
              </p>
              <p className="tt-p" data-at="1">
                MADE TO BLOOM dành cho bạn những cách nhỏ bé để gửi gắm điều riêng tư ấy: một dòng
                chữ viết tay, một lời nhắn dành riêng cho người nhận,
              </p>
              <p className="tt-p" data-at="2">
                hay một mã QR lưu giữ những kỷ niệm qua hình ảnh, âm thanh và những đường dẫn thân
                quen.
              </p>
              <p className="tt-p tt-last" data-at="3">
                Để bên cạnh đóa hoa, còn có một câu chuyện chỉ thuộc về những người thương yêu.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
