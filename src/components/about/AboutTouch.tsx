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
    t: "Viết điều bạn muốn nói",
    d: "Dịch vụ miễn phí: cửa hàng viết lời nhắn của bạn lên thiệp, hoặc trực tiếp lên bề mặt hộp mica bằng bút trắng. Bạn chọn kiểu chữ; cửa hàng kiểm tra chính tả trước khi viết.",
  },
  {
    k: "QR MEMORY",
    t: "Gắn cả một ký ức vào mã QR",
    d: "Bạn gửi đường liên kết đến video, hình ảnh, album hoặc bài hát. Cửa hàng tạo mã QR và đính kèm vào sản phẩm. Liên kết cần bắt đầu bằng https://.",
  },
  {
    k: "DÙNG CHO MỌI SẢN PHẨM",
    t: "Cho mọi hộp Signature Bloom",
    d: "Lời nhắn (viết lên thiệp hoặc lên mặt hộp mica) và QR Memory đều có thể chọn cho từng sản phẩm Signature Bloom.",
  },
  {
    k: "KỂ CẢ BLOOM CARD",
    t: "Và cả tấm thiệp hoa đứng",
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
    const desk = s.querySelector<HTMLElement>(".ab-tc-desk");
    const card = s.querySelector<HTMLElement>(".ab-tc-card");
    const flip = s.querySelector<HTMLElement>(".ab-tc-flip");
    const boxEl = s.querySelector<HTMLElement>('[data-p="box"]');
    const envEl = s.querySelector<HTMLElement>('[data-p="card"]');
    const lines = Array.from(s.querySelectorAll<HTMLElement>(".ab-tc-line"));
    const count = s.querySelector<HTMLElement>(".ab-tc-count b");
    const fname = s.querySelector<HTMLElement>(".ab-tc-fname");
    if (!desk || !card || !flip || !boxEl || !envEl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sm = (v: number) => {
      const x = clamp(v);
      return x * x * (3 - 2 * x);
    };
    const mix = (a: number, b: number, k: number) => a + (b - a) * k;
    let raf = 0;
    let last = "";
    const update = () => {
      raf = 0;
      const r = t.getBoundingClientRect();
      const span = t.offsetHeight - s.offsetHeight;
      const pin = parseFloat(getComputedStyle(s).top) || 0;
      const p = reduce ? 0.99 : clamp((pin - r.top) / Math.max(1, span));
      const step = p < 0.34 ? 1 : p < 0.66 ? 2 : p < 0.84 ? 3 : 4;

      // message: typed slowly, one hand-writing style at a time, each held before the next
      const write = clamp(p / 0.24);
      const phase = Math.min(2, Math.floor(write * 3));
      const part = write >= 1 ? 1 : clamp((write * 3 - phase) / 0.72);
      const id = MESSAGE_FONT_ORDER[phase] ?? MESSAGE_FONT_ORDER[0]!;
      const full = MESSAGE_FONTS[id].sample;
      const take = Math.round(part * full.length);
      const key = `${step}|${phase}|${take}`;
      if (key !== last) {
        last = key;
        s.dataset["step"] = String(step);
        if (count) count.textContent = String(take);
        if (fname) fname.textContent = MESSAGE_FONTS[id].label;
        lines.forEach((el, i) => {
          el.dataset["on"] = i === phase ? "" : "no";
          if (i !== phase) return;
          const [x, y] = el.children as unknown as HTMLElement[];
          if (x && y) {
            x.textContent = full.slice(0, take);
            y.textContent = full.slice(take);
          }
        });
      }

      // scroll-scrubbed props: the note, the QR sticker, the price tag and the labels are stuck on one after another
      const q = (a: number, b: number) => sm((p - a) / (b - a));
      s.style.setProperty("--q0", q(0.24, 0.31).toFixed(3));
      s.style.setProperty("--q1", q(0.4, 0.47).toFixed(3));
      s.style.setProperty("--q2", q(0.47, 0.56).toFixed(3));
      s.style.setProperty("--q3", q(0.56, 0.66).toFixed(3));

      // card: flips to its back, then leaves so each product gets the stage to itself
      const dr = desk.getBoundingClientRect();
      const out = q(0.68, 0.77);
      const ry = 180 * q(0.34, 0.4);
      s.style.setProperty("--qf", q(0.34, 0.38).toFixed(3));
      card.style.left = `${dr.width / 2 - out * dr.width * 0.1}px`;
      card.style.top = `${dr.height / 2 - (card.offsetWidth || 0) * 0.03}px`;
      card.style.scale = String(1 - 0.16 * out);
      card.style.rotate = `${-4 * out}deg`;
      card.style.opacity = String(1 - out);
      flip.style.transform = `rotateY(${ry}deg)`;

      const inB = q(0.7, 0.79);
      const outB = q(0.84, 0.9);
      const inE = q(0.87, 0.95);
      boxEl.style.opacity = String(inB * (1 - outB));
      boxEl.style.transform = `translate(${(1 - inB) * 70 - outB * 90}px, ${(1 - inB) * 24}px)`;
      envEl.style.opacity = String(inE);
      envEl.style.transform = `translate(${(1 - inE) * 90}px, ${(1 - inE) * 24}px)`;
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
            <div className="ab-tc-pimg">
              <img src={box} alt="Hộp mica Signature Bloom" width={899} height={900} />
            </div>
            <figcaption>Signature Bloom</figcaption>
            <ul className="ab-tc-ticks">
              <li>Lời nhắn riêng</li>
              <li>Mã QR kỷ niệm</li>
            </ul>
          </figure>
          <figure className="ab-tc-prod" data-p="card">
            <div className="ab-tc-pimg">
              <img src={card} alt="Bloom Card" width={900} height={874} />
            </div>
            <figcaption>Bloom Card</figcaption>
            <ul className="ab-tc-ticks">
              <li>Lời nhắn riêng</li>
              <li>Mã QR kỷ niệm</li>
            </ul>
          </figure>

          <div className="ab-tc-card">
            <div className="ab-tc-flip">
              <div className="ab-tc-face ab-tc-front">
                <img
                  className="ab-tc-paper"
                  src={paper}
                  alt=""
                  width={572}
                  height={683}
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
                  <span className="ab-tc-fname" /> · <b>0</b>/{PERSONAL_MESSAGE_MAX_LENGTH} ký tự
                </p>
                <span className="ab-tc-free">MIỄN PHÍ</span>
                <div className="ab-tc-note">
                  <i aria-hidden="true" />
                  <b>Miễn phí</b>
                  <span>Viết lên thiệp, hoặc trực tiếp lên mặt hộp mica bằng bút trắng</span>
                </div>
              </div>
              <div className="ab-tc-face ab-tc-back">
                <img
                  className="ab-tc-paper"
                  src={paper}
                  alt=""
                  width={572}
                  height={683}
                  aria-hidden="true"
                />
                <div className="ab-tc-sticker">
                  <Qr />
                </div>
                <ul className="ab-tc-kinds">
                  {["https://", "Video", "Hình ảnh", "Album", "Bài hát"].map((k, i) => (
                    <li key={k} style={{ "--i": i } as React.CSSProperties}>
                      {k}
                    </li>
                  ))}
                </ul>
                <div className="ab-tc-tag">
                  <i aria-hidden="true" />
                  <small>QR MEMORY</small>
                  <b>+{formatVND(QR_MEMORY_PRICE)}</b>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="ab-tc-caps" aria-live="polite">
          {CAPTIONS.map((c, i) => (
            <div key={c.k} className="ab-tc-cap" data-n={i + 1}>
              <span className="ab-tc-n">0{i + 1} / 04</span>
              <h3>{c.k}</h3>
              <p className="ab-tc-title">{c.t}</p>
              <p className="ab-tc-desc">{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
