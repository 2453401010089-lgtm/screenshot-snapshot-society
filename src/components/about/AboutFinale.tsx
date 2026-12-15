import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import meadow from "@/assets/about/open-meadow.webp";
import { startDrift } from "@/components/about/driftScene";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Closing: the camera walks back out of the meadow it entered at the start. */
export function AboutFinale() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const t = root.current;
    const s = t?.querySelector<HTMLElement>(".ab-fn-stage");
    const cv = t?.querySelector<HTMLCanvasElement>(".ab-fn-drift");
    if (!t || !s) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const pin = parseFloat(getComputedStyle(s).top) || 0;
      const p = reduce
        ? 1
        : clamp(
            (pin - t.getBoundingClientRect().top) / Math.max(1, t.offsetHeight - s.offsetHeight),
          );
      const e = 1 - Math.pow(1 - clamp(p / 0.75), 2);
      s.style.setProperty("--z", (1.85 - 0.85 * e).toFixed(4));
      s.style.setProperty("--t", clamp((p - 0.35) / 0.3).toFixed(3));
      s.style.setProperty("--b", clamp((p - 0.62) / 0.25).toFixed(3));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const stop =
      !reduce && cv ? startDrift(cv, s, window.matchMedia("(max-width: 820px)").matches) : () => {};
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      stop();
    };
  }, []);

  return (
    <section className="ab-fn" ref={root} aria-labelledby="ab-fn-h">
      <div className="ab-fn-stage">
        <div className="ab-fn-photo" aria-hidden="true">
          <img src={meadow} alt="" width={2340} height={1317} loading="lazy" decoding="async" />
        </div>
        <canvas className="ab-fn-drift" aria-hidden="true" />
        <div className="ab-fn-veil" aria-hidden="true" />
        <div className="ab-fn-copy">
          <p className="ab-fn-love">WITH LOVE</p>
          <h2 id="ab-fn-h">Cảm ơn bạn đã ghé thăm khu vườn của chúng tôi.</h2>
          <div className="ab-fn-btns">
            <Link to="/collection" className="btn-bloom">
              EXPLORE COLLECTION
            </Link>
            <Link to="/shop" search={{ line: undefined }} className="btn-bloom ab-fn-alt">
              SHOP NOW
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
