import { useState } from "react";

import letterImg from "@/assets/home/garden-ch3-letter.webp.asset.json";
import loosePetalsImg from "@/assets/home/garden-fg-petals.webp.asset.json";
import {
  formatVND,
  MESSAGE_FONT_ORDER,
  MESSAGE_FONTS,
  PERSONAL_MESSAGE_MAX_LENGTH,
  QR_MEMORY_PRICE,
  type MessageFontId,
} from "@/lib/catalog";

import { ChapterLabel, CHAPTERS, FlowerMark, TornEdge, vars } from "./shared";

// A decorative pattern, deliberately not a scannable code.
const QR_CELLS = Array.from({ length: 81 }, (_, i) => {
  const x = i % 9;
  const y = Math.floor(i / 9);
  const corner = (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5);
  const centre = x > 2 && x < 6 && y > 2 && y < 6;
  const eye = corner && x % 3 === 1 && y % 3 === 1;
  return !centre && (corner ? !eye : (x * 7 + y * 5 + x * y) % 3 === 0);
});

/** 03 — A LETTER IN BLOOM: the free handwritten message and the optional QR MEMORY. */
export function LetterChapter() {
  const [text, setText] = useState("");
  const [font, setFont] = useState<MessageFontId>("dancing-script");
  const shownText = text.trim() ? text : MESSAGE_FONTS[font].sample;

  return (
    <section
      id={CHAPTERS[2].id}
      data-chapter="3"
      data-par
      className="gh-ch gh-three"
      aria-labelledby="gh-three-title"
    >
      <TornEdge edge="top" />
      <div className="gh-wrap gh-three-grid">
        <div className="gh-letter-art" data-par>
          <figure className="gh-letter-photo" data-reveal="mask">
            <img
              src={letterImg.url}
              alt=""
              width={1024}
              height={1280}
              loading="lazy"
              className="gh-par"
              style={vars({ "--depth": "-34px" })}
            />
          </figure>
          <div className="gh-ink-card gh-par" style={vars({ "--depth": "44px" })}>
            <p className="gh-ink-kicker">Nét bút trắng · xem thử</p>
            <p
              className="gh-ink-text"
              data-reveal="write"
              style={{ fontFamily: MESSAGE_FONTS[font].cssFamily }}
              aria-live="polite"
            >
              {shownText}
            </p>
          </div>
        </div>

        <div className="gh-three-copy">
          <ChapterLabel index={2} />
          <h2 id="gh-three-title" className="gh-title" data-reveal="lines">
            <span className="gh-line">
              <span>A LETTER</span>
            </span>{" "}
            <span className="gh-line gh-indent" style={vars({ "--i": 1.5 })}>
              <span>
                <em>in bloom</em>
              </span>
            </span>
          </h2>
          <p className="gh-lede" data-reveal="rise" style={vars({ "--d": "450ms" })}>
            Một lá thư được viết bằng hoa, một lời nhắn được lưu giữ bằng cảm xúc. Món quà trở nên riêng
            tư hơn khi mang theo chính lời của bạn.
          </p>

          <div className="gh-message" data-reveal="rise">
            <h3>PERSONAL MESSAGE</h3>
            <p>
              Gửi cho chúng mình lời nhắn riêng của bạn, tối đa {PERSONAL_MESSAGE_MAX_LENGTH} ký tự. Lời
              nhắn được viết tay bằng bút trắng lên món quà và được kiểm tra chính tả trước khi hoàn
              thiện. Dịch vụ này miễn phí.
            </p>
            <label htmlFor="gh-message-input">Viết thử lời nhắn của bạn</label>
            <textarea
              id="gh-message-input"
              rows={2}
              maxLength={PERSONAL_MESSAGE_MAX_LENGTH}
              value={text}
              onChange={(event) => setText(event.target.value.slice(0, PERSONAL_MESSAGE_MAX_LENGTH))}
              placeholder={MESSAGE_FONTS[font].sample}
              aria-describedby="gh-message-count gh-message-note"
            />
            <div className="gh-message-row">
              <div className="gh-fonts" role="group" aria-label="Kiểu chữ viết tay">
                {MESSAGE_FONT_ORDER.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={font === id}
                    onClick={() => setFont(id)}
                    style={{ fontFamily: MESSAGE_FONTS[id].cssFamily }}
                  >
                    {MESSAGE_FONTS[id].label}
                  </button>
                ))}
              </div>
              <span id="gh-message-count" className="gh-count">
                {text.length}/{PERSONAL_MESSAGE_MAX_LENGTH}
              </span>
            </div>
            <p id="gh-message-note" className="gh-note">
              Đây là bản xem thử nét chữ. Lời nhắn chính thức được nhập ở bước đặt hàng.
            </p>
          </div>

          <div className="gh-qr" data-reveal="rise">
            <div className="gh-qr-tag" aria-hidden="true">
              <span className="gh-qr-string" />
              <div className="gh-qr-grid">
                {QR_CELLS.map((on, i) => (
                  <i key={i} data-on={on} />
                ))}
                <FlowerMark className="gh-qr-flower" />
              </div>
              <small>Hình minh hoạ</small>
            </div>
            <div>
              <h3>QR MEMORY</h3>
              <p>
                Một mã QR nhỏ gắn kèm món quà, dẫn đến đường dẫn kỷ niệm của riêng bạn: một album ảnh,
                một video hay một bản nhạc. Bạn gửi đường dẫn khi đặt hàng, hoặc ghi chú để gửi nội
                dung sau.
              </p>
              <p className="gh-qr-price">Tuỳ chọn thêm · +{formatVND(QR_MEMORY_PRICE)}</p>
            </div>
          </div>
        </div>
      </div>
      <img
        src={loosePetalsImg.url}
        alt=""
        aria-hidden="true"
        width={800}
        height={800}
        loading="lazy"
        className="gh-three-petals gh-par"
        style={vars({ "--depth": "-90px" })}
      />
      <TornEdge edge="bottom" />
    </section>
  );
}
