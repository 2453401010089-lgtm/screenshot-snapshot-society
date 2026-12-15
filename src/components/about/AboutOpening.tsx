import { useEffect, useRef } from "react";

import meadow from "@/assets/about/open-meadow.webp";
import { startDrift } from "@/components/about/driftScene";

const POINTS = [
  "Đề cao cảm xúc của người tặng và người nhận.",
  "Mỗi món quà đều có thể mang dấu ấn cá nhân.",
  "Được làm ra để lưu giữ kỷ niệm lâu dài.",
] as const;

const TOTAL = POINTS.reduce((n, t) => n + t.length, 0);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => v * v * (3 - 2 * v);

/** Scroll timeline (0..1): the camera walks into the meadow the whole way; the gift tag slides in from the right, hooks onto the last "o", then its three lines are typed. */
const SLIDE = [0.1, 0.34] as const;
const HOOK = [0.34, 0.4] as const;
const TYPE = [0.44, 0.9] as const;

/** The opening of ABOUT US: a meadow at golden hour that the camera walks deep into while the brand is introduced. */
export function AboutOpening() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".ab-o-stage");
    const anchor = section?.querySelector<HTMLElement>(".ab-o-a");
    const card = section?.querySelector<HTMLElement>(".ab-o-card");
    if (!section || !stage || !anchor || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lines = Array.from(section.querySelectorAll<HTMLElement>(".ab-o-line"));
    const shown = lines.map(() => -1);

    let target = 0;
    let p = 0;
    let raf = 0;
    let cardX = 0; // where the card's left edge sits relative to the hook (px)
    let travel = 0; // how far right of the hook the tag starts (px)
    let hooked = false;

    const measure = () => {
      const a = anchor.getBoundingClientRect();
      const cw = card.offsetWidth;
      const margin = 16;
      const wanted = a.left + a.width / 2 - cw / 2;
      const left = clamp(wanted, margin, Math.max(margin, window.innerWidth - margin - cw));
      cardX = left - (a.left + a.width / 2);
      travel = window.innerWidth - (a.left + a.width / 2) + cw + 80;
      stage.style.setProperty("--cl", `${cardX.toFixed(1)}px`);
    };
    const read = () => {
      const r = section.getBoundingClientRect();
      const span = section.offsetHeight - stage.offsetHeight;
      target = clamp(-r.top / Math.max(1, span));
    };
    const apply = () => {
      const z = 1 + 0.85 * Math.pow(p, 1.25);
      stage.style.setProperty("--z", z.toFixed(4));
      const slide = ease(clamp((p - SLIDE[0]) / (SLIDE[1] - SLIDE[0])));
      const hook = ease(clamp((p - HOOK[0]) / (HOOK[1] - HOOK[0])));
      stage.style.setProperty("--tx", `${((1 - slide) * travel).toFixed(1)}px`);
      stage.style.setProperty("--ty", `${((1 - hook) * 18).toFixed(2)}px`);
      stage.style.setProperty("--tv", slide > 0.001 ? "1" : "0");
      const done = hook >= 1;
      if (done !== hooked) {
        hooked = done;
        stage.dataset["hooked"] = done ? "1" : "0";
      }
      let left = Math.round(clamp((p - TYPE[0]) / (TYPE[1] - TYPE[0])) * TOTAL);
      lines.forEach((el, i) => {
        const text = POINTS[i] ?? "";
        const n = clamp(left, 0, text.length);
        left -= n;
        if (n !== shown[i]) {
          shown[i] = n;
          const [a, b] = el.children;
          if (a) a.textContent = text.slice(0, n);
          if (b) b.textContent = text.slice(n);
        }
        el.dataset["live"] = n > 0 && n < text.length ? "1" : "0";
      });
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      p += (target - p) * 0.09;
      apply();
    };

    measure();
    if (reduce) {
      p = 1;
      stage.dataset["hooked"] = "1";
      apply();
    } else {
      read();
      p = target;
      apply();
    }
    const onScroll = () => {
      if (!reduce) read();
    };
    const onResize = () => {
      measure();
      apply();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(section);
    void document.fonts?.ready.then(onResize);
    const drift = section.querySelector<HTMLCanvasElement>(".ab-o-drift");
    const stopDrift =
      !reduce && drift
        ? startDrift(drift, stage, window.matchMedia("(max-width: 820px)").matches)
        : () => {};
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
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      io.disconnect();
      stopDrift();
    };
  }, []);

  return (
    <section id="ab-brand" className="ab-open" ref={root} aria-labelledby="ab-title">
      <div className="ab-o-stage" data-hooked="0">
        <div className="ab-o-clip" aria-hidden="true">
          <div className="ab-o-photo" aria-hidden="true">
            <img
              src={meadow}
              alt=""
              width={2340}
              height={1317}
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <canvas className="ab-o-drift" aria-hidden="true" />
          <div className="ab-o-sun" aria-hidden="true" />
          <div className="ab-o-fade" aria-hidden="true" />
        </div>

        <div className="ab-o-copy">
          <h1 id="ab-title" className="ab-o-title">
            MADE TO BLOOM
          </h1>
          <p className="ab-o-lead">
            là thương hiệu quà tặng hoa mang tính nghệ thuật, tập trung vào hoa sáp có hương thơm và
            những món quà được thiết kế từ h
            <span className="ab-o-a">
              o
              <span className="ab-o-tag" aria-hidden="true">
                <span className="ab-o-slide">
                  <span className="ab-o-swing">
                    <i className="ab-o-string" />
                    <i className="ab-o-ring" />
                    <span className="ab-o-card">
                      <span className="ab-o-paper">
                        <i className="ab-o-hole" />
                        <span className="ab-o-label">Made to bloom</span>
                        {POINTS.map((t) => (
                          <span key={t} className="ab-o-line">
                            <span />
                            <span className="ab-o-rest">{t}</span>
                          </span>
                        ))}
                      </span>
                    </span>
                  </span>
                </span>
              </span>
            </span>
            a.
          </p>
          <ul className="sr-only">
            {POINTS.map((t) => (
              <li key={t}>{t}</li>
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
