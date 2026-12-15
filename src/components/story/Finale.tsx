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

/** The ending: an envelope opens, a letter slides out, the camera moves in and the words are written. */
export function Finale() {
  const root = useRef<HTMLElement | null>(null);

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

        <h2 id="fin-title" className="fin-title">
          LET YOUR FEELINGS <span>BLOOM</span>
        </h2>

        <div className="env-cam">
          <div className="env-scene">
            <img className="env-l env-back" src={openImg} alt="" />
            <span className="env-l env-inside" />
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

        <Link to="/collection" className="fin-cta">
          EXPLORE COLLECTION
        </Link>
      </div>
    </section>
  );
}
