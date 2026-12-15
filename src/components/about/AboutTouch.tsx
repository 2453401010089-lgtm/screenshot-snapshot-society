import { useEffect, useMemo, useRef } from "react";

import box from "@/assets/about/care-box.webp";
import card from "@/assets/about/care-card.webp";
import paper from "@/assets/about/touch-card.webp";
import {
  MESSAGE_FONTS,
  MESSAGE_FONT_ORDER,
  PERSONAL_MESSAGE_MAX_LENGTH,
  QR_MEMORY_PRICE,
  formatVND,
} from "@/lib/catalog";

const CAPTIONS = [
  {
    k: "PERSONAL MESSAGE",
    d: "Dịch vụ miễn phí: cửa hàng viết lời nhắn của bạn lên thiệp, hoặc trực tiếp lên bề mặt hộp mica bằng bút trắng. Bạn chọn kiểu chữ; cửa hàng kiểm tra chính tả trước khi viết.",
  },
  {
    k: "QR MEMORY",
    d: "Bạn gửi đường liên kết đến video, hình ảnh, album hoặc bài hát. Cửa hàng tạo mã QR và đính kèm vào sản phẩm. Liên kết cần bắt đầu bằng https://.",
  },
  {
    k: "DÙNG CHO MỌI SẢN PHẨM",
    d: "Lời nhắn (viết lên thiệp hoặc lên mặt hộp mica) và QR Memory đều có thể chọn cho từng sản phẩm Signature Bloom.",
  },
  {
    k: "KỂ CẢ BLOOM CARD",
    d: "Tấm thiệp hoa đứng cũng mang được lời nhắn riêng và mã QR kỷ niệm.",
  },
] as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** A tiny deterministic QR-looking grid (decorative). */
function qrCells() {
  const n = 21;
  const out: [number, number][] = [];
  let s = 7;
  const rnd = () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
  const finder = (x: number, y: number) => x < 8 && y < 8;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (finder(x, y) || finder(n - 1 - x, y) || finder(x, n - 1 - y)) continue;
      if (rnd() > 0.52) out.push([x, y]);
    }
  return out;
}

function Qr() {
  const cells = useMemo(qrCells, []);
  const n = 21;
  const eye = (x: number, y: number) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width="7" height="7" />
      <rect x="1" y="1" width="5" height="5" className="ab-tc-hole" />
      <rect x="2" y="2" width="3" height="3" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} className="ab-tc-qr" aria-hidden="true">
      <rect x="-1" y="-1" width={n + 2} height={n + 2} className="ab-tc-hole" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
      {eye(0, 0)}
      {eye(n - 7, 0)}
      {eye(0, n - 7)}
    </svg>
  );
}

/** Personalization: a message is written on a card, a QR is stuck on its back, then it travels onto each product. */
export function AboutTouch() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = track.current;
    const s = stage.current;
    if (!t || !s) return;
    const lines = Array.from(s.querySelectorAll<HTMLElement>(".ab-tc-line"));
    const count = s.querySelector<HTMLElement>(".ab-tc-count b");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = "";
    const update = () => {
      raf = 0;
      const r = t.getBoundingClientRect();
      const span = t.offsetHeight - s.offsetHeight;
      const pin = parseFloat(getComputedStyle(s).top) || 0;
      const p = clamp((pin - r.top) / Math.max(1, span));
      const step = reduce ? 4 : p < 0.3 ? 1 : p < 0.55 ? 2 : p < 0.78 ? 3 : 4;
      const write = reduce || step > 1 ? 1 : clamp(p / 0.24);
      const phase = Math.min(2, Math.floor(write * 3));
      const part = clamp(write * 3 - phase);
      const id = MESSAGE_FONT_ORDER[phase] ?? MESSAGE_FONT_ORDER[0]!;
      const full = MESSAGE_FONTS[id].sample;
      const take = Math.round(part * full.length);
      const key = `${step}|${phase}|${take}`;
      if (key === last) return;
      last = key;
      s.dataset["step"] = String(step);
      if (count) count.textContent = String(take);
      lines.forEach((el, i) => {
        el.dataset["on"] = i === phase ? "" : "no";
        if (i !== phase) return;
        const [x, y] = el.children as unknown as HTMLElement[];
        if (x && y) {
          x.textContent = full.slice(0, take);
          y.textContent = full.slice(take);
        }
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  return (
    <section id="ab-touch" className="ab-tc" ref={track} aria-labelledby="ab-touch-h">
      <div className="ab-tc-stage" ref={stage} data-step="1">
        <header className="ab-tc-head">
          <p className="ab-mark">THE ART OF PERSONAL TOUCH</p>
          <h2 id="ab-touch-h" className="ab-h">
            PERSONALIZATION <em>guide</em>
          </h2>
        </header>

        <div className="ab-tc-desk">
          <figure className="ab-tc-prod" data-p="box">
            <img src={box} alt="Hộp mica Signature Bloom" width={899} height={900} />
            <figcaption>Signature Bloom</figcaption>
          </figure>
          <figure className="ab-tc-prod" data-p="card">
            <img src={card} alt="Bloom Card" width={900} height={874} />
            <figcaption>Bloom Card</figcaption>
          </figure>

          <div className="ab-tc-card">
            <div className="ab-tc-flip">
              <div className="ab-tc-face ab-tc-front">
                <img
                  className="ab-tc-paper"
                  src={paper}
                  alt=""
                  width={573}
                  height={682}
                  aria-hidden="true"
                />
                <div className="ab-tc-text" aria-label="Ba kiểu chữ viết tay">
                  {MESSAGE_FONT_ORDER.map((id) => (
                    <p
                      key={id}
                      className="ab-tc-line"
                      style={{ fontFamily: MESSAGE_FONTS[id].cssFamily }}
                    >
                      <span />
                      <span className="ab-tc-rest" />
                    </p>
                  ))}
                </div>
                <p className="ab-tc-count">
                  <b>0</b>/{PERSONAL_MESSAGE_MAX_LENGTH} ký tự · {MESSAGE_FONT_ORDER.length} kiểu
                  chữ
                </p>
                <span className="ab-tc-free">MIỄN PHÍ</span>
              </div>
              <div className="ab-tc-face ab-tc-back">
                <img
                  className="ab-tc-paper"
                  src={paper}
                  alt=""
                  width={573}
                  height={682}
                  aria-hidden="true"
                />
                <div className="ab-tc-sticker">
                  <Qr />
                </div>
                <ul className="ab-tc-kinds">
                  <li>https://</li>
                  <li>Video</li>
                  <li>Hình ảnh</li>
                  <li>Album</li>
                  <li>Bài hát</li>
                </ul>
                <span className="ab-tc-price">+{formatVND(QR_MEMORY_PRICE)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="ab-tc-caps" aria-live="polite">
          {CAPTIONS.map((c, i) => (
            <div key={c.k} className="ab-tc-cap" data-n={i + 1}>
              <h3>{c.k}</h3>
              <p>{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
