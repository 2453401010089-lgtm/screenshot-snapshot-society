import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";

import stem from "@/assets/story/story-stem.webp.asset.json";

/** A photograph mounted on the page like a print: full image, never cropped. */
function Print({
  src,
  alt,
  w,
  h,
  className = "",
  tape = false,
  eager = false,
  children,
}: {
  src: string;
  alt: string;
  w: number;
  h: number;
  className?: string;
  tape?: boolean;
  eager?: boolean;
  children?: ReactNode;
}) {
  return (
    <figure className={`os-print ${className}`} data-os data-tape={tape ? "" : undefined}>
      <img
        src={src}
        alt={alt}
        width={w}
        height={h}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
      />
      {children}
    </figure>
  );
}

/** Decorative stand-in for a QR code; it encodes nothing and is hidden from assistive technology. */
export function QrMotif() {
  const cells: ReactNode[] = [];
  const size = 11;
  const finder = (x: number, y: number) =>
    (x < 3 && y < 3) || (x > size - 4 && y < 3) || (x < 3 && y > size - 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const on =
        finder(x, y) ||
        (!finder(x - 1, y) &&
          !finder(x + 1, y) &&
          !finder(x, y - 1) &&
          !finder(x, y + 1) &&
          (x * 7 + y * 13 + x * y) % 3 === 0);
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className="os-qr-code"
      shapeRendering="crispEdges"
    >
      {cells}
    </svg>
  );
}

export function StoryBook() {
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-os]"));
    if (typeof IntersectionObserver === "undefined") return;
    // Anything already on screen stays visible, so the page never blinks when it becomes interactive.
    for (const item of items) {
      if (item.getBoundingClientRect().top < window.innerHeight) item.dataset["in"] = "";
    }
    el.dataset["ready"] = "";
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset["in"] = "";
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    for (const item of items) io.observe(item);
    return () => io.disconnect();
  }, []);

  return (
    <div className="os" ref={root}>
      {/* Let your feelings bloom */}
      <section className="os-end" aria-labelledby="os-end-title">
        <div className="os-end-stem os-drift">
          <Print src={stem.url} alt="Một bông hoa hồng nằm trên nền giấy" w={1100} h={1467} tape />
        </div>
        <div className="os-end-text">
          <h2 id="os-end-title" className="os-end-title" data-os>
            LET YOUR FEELINGS BLOOM
          </h2>
          <div data-os>
            <p className="os-lead">
              Mỗi bông hoa đều có cách nở riêng, cũng như mỗi người có một cách thể hiện tình cảm
              khác nhau.
            </p>
            <p className="os-body">
              MADE TO BLOOM hy vọng rằng những sáng tạo của chúng mình sẽ trở thành một phần trong
              những khoảnh khắc đáng nhớ của bạn – từ những dịp đặc biệt đến những ngày bình thường
              cần một lời yêu thương.
            </p>
            <p className="os-body">Cảm ơn bạn đã ghé thăm khu vườn nhỏ của MADE TO BLOOM.</p>
          </div>
          <p className="os-slogan" data-os>
            BLOOM YOUR <em>FEELINGS.</em>
          </p>
          <Link to="/collection" className="btn-bloom os-end-cta" data-os>
            EXPLORE COLLECTION
          </Link>
        </div>
      </section>
    </div>
  );
}
