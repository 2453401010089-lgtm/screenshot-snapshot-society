import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * One horizontal strip of pieces: swipe, drag with the mouse, or use the arrows.
 * It never touches the page's vertical scroll.
 */
export function Rail({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  const list = useRef<HTMLUListElement | null>(null);
  const bar = useRef<HTMLSpanElement | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const max = el.scrollWidth - el.clientWidth;
      const p = max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0;
      bar.current?.style.setProperty("--p", String((1 + p * (count - 1)) / count));
      setIndex(Math.round(p * (count - 1)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();

    // Mouse drag; touch already scrolls natively. A drag must not open the piece under the pointer.
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      down = true;
      moved = false;
      startX = event.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (event: PointerEvent) => {
      if (!down) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      el.setAttribute("data-drag", "true");
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (moved)
        window.setTimeout(() => {
          moved = false;
          el.removeAttribute("data-drag");
        }, 0);
    };
    const onClick = (event: MouseEvent) => {
      if (!moved) return;
      event.preventDefault();
      event.stopPropagation();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("click", onClick, true);
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("click", onClick, true);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [count]);

  const step = (direction: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    const target = Math.min(count - 1, Math.max(0, index + direction));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: ((el.scrollWidth - el.clientWidth) * target) / (count - 1),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return (
    <div className="fa-rail-wrap">
      <ul ref={list} className="fa-rail" aria-label={label}>
        {children}
      </ul>
      <div className="fa-rail-ctl">
        <button type="button" aria-label={`PREVIOUS · ${label}`} disabled={index === 0} onClick={() => step(-1)}>
          <ArrowLeft aria-hidden="true" />
        </button>
        <div className="fa-rail-bar" aria-hidden="true">
          <span ref={bar} />
        </div>
        <p className="fa-rail-count" aria-live="polite">
          {String(index + 1).padStart(2, "0")} <span aria-hidden="true">/</span> {String(count).padStart(2, "0")}
        </p>
        <button type="button" aria-label={`NEXT · ${label}`} disabled={index === count - 1} onClick={() => step(1)}>
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
