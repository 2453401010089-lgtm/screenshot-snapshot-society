import { useEffect, useRef } from "react";

import card from "@/assets/story/touch-card.webp";
import bride from "@/assets/story/touch-bride.webp";
import cake from "@/assets/story/touch-cake.webp";
import candle from "@/assets/story/touch-candle.webp";
import grad from "@/assets/story/touch-grad.webp";
import picnic from "@/assets/story/touch-picnic.webp";

import { QrMotif } from "./StoryBook";

// moments that fly out of the QR: [photo, x, y (in card heights from its centre), tilt, size]
const MOMENTS = [
  [candle, -0.8, -0.22, -7, 0.44],
  [picnic, 0.7, -0.36, 6, 0.42],
  [cake, -0.76, 0.5, 5, 0.44],
  [bride, 0.72, 0.5, -6, 0.46],
  [grad, 0.02, -0.82, 3, 0.4],
] as const;

const STEPS = [0.14, 0.4, 0.64];
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** One card, three personal touches: handwriting, a message, a QR that opens memories. */
export function Touch() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".tt-stage");
    if (!section || !stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let step = -1;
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
    <section ref={root} className="tt" data-step="0" aria-labelledby="tt-title">
      <div className="tt-stage">
        <span className="tt-glow" aria-hidden="true" />
        <span className="tt-floor" aria-hidden="true" />
        <div className="tt-copy">
          <h2 id="tt-title" className="tt-title">
            A TOUCH <br />
            OF YOU
          </h2>
          <div className="tt-words">
            <p className="tt-p" data-at="0">
              Có những điều chỉ riêng bạn mới biết cách nói. Một lời nhắn dành cho người thương, một
              câu chúc chưa từng nói thành lời, hay một kỷ niệm mà bạn muốn người ấy có thể tìm lại
              bất cứ lúc nào.
            </p>
            <p className="tt-p" data-at="1">
              MADE TO BLOOM dành cho bạn những cách nhỏ bé để gửi gắm điều riêng tư ấy: một dòng chữ
              viết tay, một lời nhắn dành riêng cho người nhận,
            </p>
            <p className="tt-p" data-at="2">
              hay một mã QR lưu giữ những kỷ niệm qua hình ảnh, âm thanh và những đường dẫn thân
              quen.
            </p>
            <p className="tt-p tt-last" data-at="3">
              Để bên cạnh đóa hoa, còn có một câu chuyện chỉ thuộc về hai người.
            </p>
          </div>
        </div>

        <div className="tt-moments" aria-hidden="true">
          {MOMENTS.map(([src, x, y, tilt, size], i) => (
            <figure
              key={i}
              className="tt-moment"
              style={
                {
                  "--x": x,
                  "--y": y,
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

        <div className="tt-card" aria-label="Tấm thiệp viết tay có mã QR ở mặt sau">
          <span className="tt-contact" aria-hidden="true" />
          <img className="tt-cast tt-cast--front" src={card} alt="" aria-hidden="true" />
          <span className="tt-cast tt-cast--back" aria-hidden="true" />
          <div className="tt-flip">
            <div className="tt-face tt-front">
              <img src={card} alt="" />
              <p className="tt-hand" aria-hidden="true">
                <span>Chúc bạn một ngày thật dịu dàng,</span>
                <span>mình luôn ở đây.</span>
                <span className="tt-sign">— mình</span>
              </p>
            </div>
            <div className="tt-face tt-back" aria-hidden="true">
              <div className="tt-paper">
                <span className="tt-qr">
                  <QrMotif />
                </span>
                <span className="tt-scan">QR MEMORY</span>
                <span className="tt-kinds">
                  <i>ảnh</i>
                  <i>âm thanh</i>
                  <i>liên kết</i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
