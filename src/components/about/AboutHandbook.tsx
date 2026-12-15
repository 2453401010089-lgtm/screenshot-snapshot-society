import { useEffect, useRef } from "react";

import message from "@/assets/about/about-message.webp.asset.json";
import qrtag from "@/assets/about/about-qrtag.webp.asset.json";
import { AboutCare } from "@/components/about/AboutCare";
import { AboutOpening } from "@/components/about/AboutOpening";
import { AboutPromise } from "@/components/about/AboutPromise";
import { AboutShip } from "@/components/about/AboutShip";
import { AboutQr } from "@/components/about/AboutQr";
import {
  MESSAGE_FONTS,
  MESSAGE_FONT_ORDER,
  PERSONAL_MESSAGE_MAX_LENGTH,
  QR_MEMORY_PRICE,
  formatVND,
} from "@/lib/catalog";
import { STANDARD_SHIPPING_FEE } from "@/lib/delivery";

export function AboutHandbook() {
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-ab]"));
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
    <div className="ab" ref={root}>
      {/* 01 — The opening: a box of flowers, woken up by light while three phrases are read */}
      <AboutOpening />
      {/* 01 — The digital memory instruction board */}
      <AboutQr />

      {/* 02 — Botanical care chart */}
      <AboutCare />

      {/* 03 — The journey of a bloom */}
      <AboutShip />

      {/* 04 — Warranty & product commitment */}
      <AboutPromise />

      {/* 06 — The art of personal touch */}
      <section id="ab-touch" className="ab-touch" aria-labelledby="ab-touch-h">
        <div className="ab-wrap">
          <header className="ab-head">
            <p className="ab-mark" data-ab>
              {"\u00a0 THE ART OF PERSONAL TOUCH"}
            </p>
            <h2 id="ab-touch-h" className="ab-h" data-ab>
              PERSONALIZATION <em>guide</em>
            </h2>
          </header>
          <div className="ab-duo">
            <article className="ab-svc ab-svc-msg">
              <figure className="ab-svc-photo" data-ab>
                <img
                  src={message.url}
                  alt="Bàn tay viết lời nhắn bằng bút trắng lên hộp mica"
                  width={1000}
                  height={1250}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
              <div className="ab-svc-text" data-ab>
                <h3>PERSONAL MESSAGE</h3>
                <p>
                  Bạn gửi lời nhắn riêng, cửa hàng sẽ viết lên sản phẩm bằng bút màu trắng. Bạn có
                  thể chọn kiểu chữ phù hợp với cảm xúc muốn gửi.
                </p>
                <ul className="ab-limits">
                  <li>
                    <b>{PERSONAL_MESSAGE_MAX_LENGTH}</b> ký tự tối đa
                  </li>
                  <li>
                    <b>{MESSAGE_FONT_ORDER.length}</b> kiểu chữ để chọn
                  </li>
                  <li>
                    <b>Trắng</b> màu bút viết
                  </li>
                </ul>
              </div>
              <div className="ab-hands" data-ab aria-label="Ba kiểu chữ viết tay">
                {MESSAGE_FONT_ORDER.map((id) => (
                  <p key={id}>
                    <span style={{ fontFamily: MESSAGE_FONTS[id].cssFamily }}>
                      {MESSAGE_FONTS[id].sample}
                    </span>
                    <small>{MESSAGE_FONTS[id].label}</small>
                  </p>
                ))}
              </div>
            </article>

            <svg
              className="ab-thread"
              viewBox="0 0 200 600"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M100,0 C20,120 180,220 100,320 S40,500 100,600" />
            </svg>

            <article className="ab-svc ab-svc-qr">
              <figure className="ab-svc-photo" data-ab>
                <img
                  src={qrtag.url}
                  alt="Thẻ mã QR buộc ruy băng trên túi mica có quai"
                  width={1000}
                  height={1250}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
              <div className="ab-svc-text" data-ab>
                <h3>QR MEMORY</h3>
                <p>
                  Bạn cung cấp đường liên kết đến video, hình ảnh, album, bài hát hoặc một nội dung
                  kỷ niệm. Cửa hàng tạo mã QR và đính kèm vào sản phẩm.
                </p>
                <ul className="ab-limits">
                  <li>
                    <b>https://</b> liên kết cần đúng định dạng
                  </li>
                  <li>
                    <b>+{formatVND(QR_MEMORY_PRICE)}</b> khi chọn dịch vụ
                  </li>
                </ul>
                <p className="ab-svc-foot">
                  Cách quét mã được hướng dẫn ở phần <a href="#ab-qr">QR MEMORY GUIDE</a>.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
