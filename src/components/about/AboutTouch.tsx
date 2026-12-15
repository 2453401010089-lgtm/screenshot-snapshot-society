import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";

import box from "@/assets/about/care-box.webp";
import paper from "@/assets/about/touch-card.webp";
import {
  MESSAGE_FONTS,
  MESSAGE_FONT_ORDER,
  PERSONAL_MESSAGE_MAX_LENGTH,
  QR_MEMORY_PRICE,
  formatVND,
  type MessageFontId,
} from "@/lib/catalog";

type Target = "card" | "mica";
type Kind = "video" | "image" | "album" | "song";

const KINDS: { id: Kind; label: string }[] = [
  { id: "video", label: "Video" },
  { id: "image", label: "Hình ảnh" },
  { id: "album", label: "Album" },
  { id: "song", label: "Bài hát" },
];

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

const SAMPLE = MESSAGE_FONTS["dancing-script"].sample;

/** Personalization guide: a hands-on try-out of how to send a message (free) and a QR link (+35.000đ). */
export function AboutTouch() {
  const [target, setTarget] = useState<Target>("card");
  const [text, setText] = useState(SAMPLE);
  const [font, setFont] = useState<MessageFontId>("dancing-script");
  const [qr, setQr] = useState(false);
  const [link, setLink] = useState("");
  const [kind, setKind] = useState<Kind>("video");

  const shown = text.trim() ? text : SAMPLE;
  const [typed, setTyped] = useState(0);
  const typing = useRef(false);
  const latest = useRef(shown);
  const viewRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  latest.current = shown;
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // re-type the message each time the place or the hand-writing changes
  useEffect(() => {
    if (!seen) {
      setTyped(0);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(latest.current.length);
      return;
    }
    typing.current = true;
    let n = 0;
    setTyped(0);
    const id = window.setInterval(() => {
      n += 1;
      setTyped(n);
      if (n >= latest.current.length) {
        typing.current = false;
        window.clearInterval(id);
      }
    }, 55);
    return () => {
      typing.current = false;
      window.clearInterval(id);
    };
  }, [seen, target, font]);

  // while you type, the card follows you letter by letter
  useEffect(() => {
    if (!typing.current) setTyped(shown.length);
  }, [shown]);

  const fs = shown.length <= 36 ? 1 : shown.length <= 62 ? 0.82 : 0.68;
  const linkBad = qr && link.trim() !== "" && !/^https?:\/\/\S+$/i.test(link.trim());
  const family = MESSAGE_FONTS[font].cssFamily;
  const total = qr ? QR_MEMORY_PRICE : 0;
  const kindLabel = KINDS.find((k) => k.id === kind)?.label ?? "";
  const writing = (
    <p
      key={`${target}-${font}`}
      className="ab-tc-msg"
      style={{ fontFamily: family, "--fs": fs } as React.CSSProperties}
    >
      <span className="ab-tc-flow" aria-hidden="true">
        {shown.slice(0, typed)}
        <i className="ab-tc-caret" data-on={typed < shown.length ? "1" : ""} />
        <span className="ab-tc-rest">{shown.slice(typed)}</span>
      </span>
      <span className="ab-tc-sr">{shown}</span>
    </p>
  );

  return (
    <section id="ab-touch" className="ab-tc" aria-labelledby="ab-touch-h">
      <div className="ab-wrap">
        <header className="ab-head ab-head-center">
          <p className="ab-mark" data-ab>
            THE ART OF PERSONAL TOUCH
          </p>
          <h2 id="ab-touch-h" className="ab-h" data-ab>
            PERSONALIZATION <em>guide</em>
          </h2>
          <p className="ab-tc-lead" data-ab>
            Thử gửi lời nhắn của bạn ngay tại đây: gõ chữ, chọn nơi viết, thêm mã QR, rồi xem sản
            phẩm thay đổi.
          </p>
        </header>

        <div className="ab-tc-lab">
          <div className="ab-tc-viewwrap">
            <div
              className="ab-tc-view"
              data-mode={target}
              ref={viewRef}
              aria-label="Xem trước sản phẩm"
            >
              <div className="ab-tc-obj" data-k="card">
                <img src={paper} alt="" aria-hidden="true" className="ab-tc-paper" />
                {target === "card" && writing}
                {target === "card" && qr && (
                  <div className="ab-tc-qrs" key="qr-card">
                    <Qr />
                  </div>
                )}
                {target === "card" && qr && (
                  <div className="ab-tc-tag" key="tag-card">
                    <i aria-hidden="true" />
                    <small>QR MEMORY</small>
                    <b>+{formatVND(QR_MEMORY_PRICE)}</b>
                  </div>
                )}
                {target === "card" && qr && (
                  <span className="ab-tc-kind" key={`kind-card-${kind}`}>
                    {kindLabel}
                  </span>
                )}
              </div>
              <div className="ab-tc-obj" data-k="mica">
                <img
                  src={box}
                  alt=""
                  aria-hidden="true"
                  width={899}
                  height={900}
                  className="ab-tc-boxpic"
                />
                {target === "mica" && writing}
                {target === "mica" && qr && (
                  <div className="ab-tc-qrs" key="qr-mica">
                    <Qr />
                  </div>
                )}
                {target === "mica" && qr && (
                  <div className="ab-tc-tag" key="tag-mica">
                    <i aria-hidden="true" />
                    <small>QR MEMORY</small>
                    <b>+{formatVND(QR_MEMORY_PRICE)}</b>
                  </div>
                )}
                {target === "mica" && qr && (
                  <span className="ab-tc-kind" key={`kind-mica-${kind}`}>
                    {kindLabel}
                  </span>
                )}
              </div>
              <p className="ab-tc-view-note">
                {target === "card" ? "Viết lên thiệp" : "Viết trực tiếp lên mặt hộp mica"} ·{" "}
                {MESSAGE_FONTS[font].label}
              </p>
            </div>
          </div>

          <div className="ab-tc-steps">
            <section className="ab-tc-step" data-ab>
              <header>
                <span className="ab-tc-no">1</span>
                <h3>Bạn muốn viết lời nhắn ở đâu?</h3>
                <span className="ab-tc-badge">MIỄN PHÍ</span>
              </header>
              <div className="ab-tc-opts" role="radiogroup" aria-label="Nơi viết lời nhắn">
                <button
                  type="button"
                  role="radio"
                  aria-checked={target === "card"}
                  className="ab-tc-opt"
                  onClick={() => setTarget("card")}
                >
                  <img src={paper} alt="" aria-hidden="true" />
                  <b>Lên thiệp</b>
                  <small>Cửa hàng viết lên tấm thiệp đi kèm</small>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={target === "mica"}
                  className="ab-tc-opt"
                  onClick={() => setTarget("mica")}
                >
                  <img src={box} alt="" aria-hidden="true" />
                  <b>Lên mặt hộp mica</b>
                  <small>Viết trực tiếp bằng bút trắng</small>
                </button>
              </div>
              <p className="ab-tc-hint">Bloom Card cũng mang được lời nhắn riêng.</p>
            </section>

            <section className="ab-tc-step" data-ab>
              <header>
                <span className="ab-tc-no">2</span>
                <h3>Gõ lời nhắn và chọn kiểu chữ</h3>
                <span className="ab-tc-badge">MIỄN PHÍ</span>
              </header>
              <label className="ab-tc-label" htmlFor="ab-tc-text">
                Lời nhắn của bạn
              </label>
              <textarea
                id="ab-tc-text"
                className="ab-tc-input"
                rows={3}
                maxLength={PERSONAL_MESSAGE_MAX_LENGTH}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={SAMPLE}
              />
              <p className="ab-tc-count">
                {text.length}/{PERSONAL_MESSAGE_MAX_LENGTH} ký tự
              </p>
              <div className="ab-tc-fonts" role="radiogroup" aria-label="Kiểu chữ">
                {MESSAGE_FONT_ORDER.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={font === id}
                    className="ab-tc-font"
                    style={{ fontFamily: MESSAGE_FONTS[id].cssFamily }}
                    onClick={() => setFont(id)}
                  >
                    {MESSAGE_FONTS[id].label}
                  </button>
                ))}
              </div>
              <p className="ab-tc-hint">
                Cửa hàng sẽ kiểm tra chính tả trước khi viết. Phần xem trước chỉ để bạn thử, nội
                dung không được gửi đi hay lưu lại.
              </p>
            </section>

            <section className="ab-tc-step" data-ab>
              <header>
                <span className="ab-tc-no">3</span>
                <h3>Thêm QR Memory</h3>
                <span className="ab-tc-badge ab-tc-badge-paid">+{formatVND(QR_MEMORY_PRICE)}</span>
              </header>
              <button
                type="button"
                role="switch"
                aria-checked={qr}
                className="ab-tc-switch"
                onClick={() => setQr((v) => !v)}
              >
                <i aria-hidden="true" />
                <span>{qr ? "Đã thêm mã QR" : "Gắn mã QR dẫn tới kỷ niệm của bạn"}</span>
              </button>
              {qr && (
                <div className="ab-tc-qrbox">
                  <label className="ab-tc-label" htmlFor="ab-tc-link">
                    Liên kết (http:// hoặc https://)
                  </label>
                  <input
                    id="ab-tc-link"
                    className="ab-tc-input"
                    inputMode="url"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://..."
                    aria-invalid={linkBad}
                  />
                  {linkBad && (
                    <p className="ab-tc-err">Liên kết cần bắt đầu bằng http:// hoặc https://.</p>
                  )}
                  <div className="ab-tc-kinds" role="radiogroup" aria-label="Loại nội dung">
                    {KINDS.map((k) => (
                      <button
                        key={k.id}
                        type="button"
                        role="radio"
                        aria-checked={kind === k.id}
                        className="ab-tc-chip"
                        onClick={() => setKind(k.id)}
                      >
                        {k.label}
                      </button>
                    ))}
                  </div>
                  <p className="ab-tc-hint">
                    Cửa hàng tạo mã QR và đính kèm vào sản phẩm. Để trống cũng được, bạn ghi chú gửi
                    liên kết sau.
                  </p>
                </div>
              )}
            </section>

            <section className="ab-tc-slip" data-ab aria-live="polite">
              <p className="ab-tc-slip-t">TÓM TẮT</p>
              <dl>
                <div>
                  <dt>Lời nhắn · {target === "card" ? "lên thiệp" : "lên mặt hộp mica"}</dt>
                  <dd>Miễn phí</dd>
                </div>
                <div>
                  <dt>QR Memory</dt>
                  <dd>{qr ? `+${formatVND(QR_MEMORY_PRICE)}` : "—"}</dd>
                </div>
                <div className="ab-tc-slip-sum">
                  <dt>Chi phí thêm</dt>
                  <dd>{total === 0 ? "0 ₫" : formatVND(total)}</dd>
                </div>
              </dl>
              <p className="ab-tc-hint">
                Lời nhắn, kiểu chữ và liên kết được điền ở bước thông tin khi đặt hàng.
              </p>
              <Link to="/shop" search={{ line: undefined }} className="btn-bloom">
                ORDER NOW
              </Link>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
