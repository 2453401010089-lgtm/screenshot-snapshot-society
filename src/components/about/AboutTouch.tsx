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
    t: "Cất vào hộp Signature Bloom",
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
    const boxImg = boxEl.querySelector<HTMLElement>(".ab-tc-pimg") ?? boxEl;
    const envImg = envEl.querySelector<HTMLElement>(".ab-tc-pimg") ?? envEl;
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
      const p = reduce ? 0.97 : clamp((pin - r.top) / Math.max(1, span));
      const step = p < 0.3 ? 1 : p < 0.52 ? 2 : p < 0.74 ? 3 : 4;

      // message: typed slowly, one hand-writing style at a time, each held before the next
      const write = clamp(p / 0.3);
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

      // card travel: measured against the real product images so it tucks in where they are
      const dr = desk.getBoundingClientRect();
      const cw = card.offsetWidth || 1;
      const rel = (el: HTMLElement) => {
        const q = el.getBoundingClientRect();
        return { x: q.left - dr.left, y: q.top - dr.top, w: q.width, h: q.height };
      };
      const B = rel(boxImg);
      const E = rel(envImg);
      const bHover = { x: B.x + B.w * 0.53, y: B.y - B.w * 0.42, s: (0.46 * B.w) / cw };
      const bIn = { x: bHover.x, y: B.y + B.w * 0.174, s: bHover.s };
      const eS = (0.42 * E.w) / cw;
      const eHover = { x: E.x + E.w * 0.55, y: E.y - E.w * 0.3, s: eS };
      const eIn = { x: eHover.x, y: E.y + E.h * 0.74 - E.w * 0.25, s: eS };
      const c0 = { x: dr.width / 2, y: dr.height / 2, s: 1 };

      let x = c0.x;
      let y = c0.y;
      let sc = 1;
      let ry = 0;
      let rot = 0;
      if (p >= 0.3) ry = 180 * sm((p - 0.3) / 0.07);
      if (p >= 0.52) {
        const k = sm((p - 0.52) / 0.08);
        ry = 180 + 180 * k;
        x = mix(c0.x, bHover.x, k);
        y = mix(c0.y, bHover.y, k);
        sc = mix(1, bHover.s, k);
        rot = -5 * Math.sin(Math.PI * k);
      }
      if (p >= 0.6) y = mix(bHover.y, bIn.y, sm((p - 0.6) / 0.1));
      if (p >= 0.72) y = mix(bIn.y, bHover.y, sm((p - 0.72) / 0.06));
      if (p >= 0.78) {
        const k = sm((p - 0.78) / 0.1);
        x = mix(bHover.x, eHover.x, k);
        y = mix(bHover.y, eHover.y, k) - dr.height * 0.1 * Math.sin(Math.PI * k);
        sc = mix(bHover.s, eS, k);
        rot = -7 * Math.sin(Math.PI * k) + 4 * k;
      }
      if (p >= 0.88) {
        const k = sm((p - 0.88) / 0.08);
        y = mix(eHover.y, eIn.y, k);
        rot = 4;
      }
      card.style.left = `${x}px`;
      card.style.top = `${y}px`;
      card.style.scale = String(sc);
      card.style.rotate = `${rot}deg`;
      card.style.zIndex = p < 0.785 ? "1" : "3";
      flip.style.transform = `rotateY(${ry}deg)`;

      const show = sm((p - 0.49) / 0.07);
      for (const el of [boxEl, envEl]) {
        el.style.opacity = String(show);
        el.style.transform = `translateY(${(1 - show) * 36}px)`;
      }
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
          </figure>
          <figure className="ab-tc-prod" data-p="card">
            <div className="ab-tc-pimg">
              <img src={card} alt="Bloom Card" width={900} height={874} />
              <img className="ab-tc-front-lip" src={card} alt="" aria-hidden="true" />
            </div>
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
                  <span className="ab-tc-fname" /> · <b>0</b>/{PERSONAL_MESSAGE_MAX_LENGTH} ký tự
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
