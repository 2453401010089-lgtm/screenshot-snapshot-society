import { useEffect, useRef } from "react";

import meadow from "@/assets/about/open-meadow.webp";
import { startDrift, startWind } from "@/components/about/windScene";

const POINTS = [
  "Đề cao cảm xúc của người tặng và người nhận.",
  "Mỗi món quà đều có thể mang dấu ấn cá nhân.",
  "Được làm ra để lưu giữ kỷ niệm lâu dài.",
] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** The opening of ABOUT US: a meadow at golden hour that the camera slowly walks into while the brand is introduced. */
export function AboutOpening() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".ab-o-stage");
    if (!section || !stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let target = 0;
    let p = 0;
    let raf = 0;
    let step = -1;

    const read = () => {
      const r = section.getBoundingClientRect();
      const span = section.offsetHeight - stage.offsetHeight;
      target = clamp(-r.top / Math.max(1, span));
    };
    const apply = () => {
      stage.style.setProperty("--p", p.toFixed(4));
      const s = p < 0.12 ? 0 : p < 0.3 ? 1 : p < 0.48 ? 2 : 3;
      if (s !== step) {
        step = s;
        stage.dataset["step"] = String(s);
      }
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      p += (target - p) * 0.09;
      apply();
    };

    read();
    p = target;
    apply();
    const onScroll = () => {
      read();
      if (reduce) {
        p = target;
        apply();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const photo = section.querySelector<HTMLElement>(".ab-o-photo");
    const gl = section.querySelector<HTMLCanvasElement>(".ab-o-gl");
    const drift = section.querySelector<HTMLCanvasElement>(".ab-o-drift");
    const phone = window.matchMedia("(max-width: 820px)").matches;
    const stopWind = !reduce && photo && gl ? startWind(photo, gl, meadow, phone) : () => {};
    const stopDrift = !reduce && drift ? startDrift(drift, stage, phone) : () => {};
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting && !raf && !reduce) raf = requestAnimationFrame(frame);
      if (!e?.isIntersecting) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(section);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      stopWind();
      stopDrift();
    };
  }, []);

  return (
    <section id="ab-brand" className="ab-open" ref={root} aria-labelledby="ab-title">
      <div className="ab-o-stage" data-step="0">
        <div className="ab-o-photo" aria-hidden="true">
          <img
            src={meadow}
            alt=""
            width={2000}
            height={1481}
            fetchPriority="high"
            decoding="async"
          />
          <canvas className="ab-o-gl" />
        </div>
        <canvas className="ab-o-drift" aria-hidden="true" />
        <div className="ab-o-sun" aria-hidden="true" />
        <div className="ab-o-fade" aria-hidden="true" />

        <div className="ab-o-copy">
          <h1 id="ab-title" className="ab-o-title">
            MADE TO BLOOM
          </h1>
          <p className="ab-o-lead">
            là thương hiệu quà tặng hoa mang tính nghệ thuật, tập trung vào hoa sáp có hương thơm và
            những món quà được thiết kế từ hoa.
          </p>
          <ul className="ab-o-points">
            {POINTS.map((t, i) => (
              <li key={t} data-at={i + 1}>
                <span>{String.fromCharCode(97 + i)}.</span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="ab-o-cue" aria-hidden="true">
          <span>CUỘN</span>
          <i />
        </p>
      </div>
    </section>
  );
}
