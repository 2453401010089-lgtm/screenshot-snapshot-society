import { useEffect, useRef } from "react";

import message from "@/assets/about/about-message.webp.asset.json";
import qrtag from "@/assets/about/about-qrtag.webp.asset.json";
import { AboutCare } from "@/components/about/AboutCare";
import { AboutOpening } from "@/components/about/AboutOpening";
import { AboutShip } from "@/components/about/AboutShip";
import { AboutQr } from "@/components/about/AboutQr";
import {
  MESSAGE_FONTS,
  MESSAGE_FONT_ORDER,
  PERSONAL_MESSAGE_MAX_LENGTH,
  QR_MEMORY_PRICE,
  SIGNATURES,
  formatVND,
} from "@/lib/catalog";
import { STANDARD_SHIPPING_FEE } from "@/lib/delivery";

const COVERED = [
  "Sản phẩm bị vỡ, nứt bao bì mica hoặc hoa bị rơi, gãy trong quá trình vận chuyển.",
  "Giao sai mẫu, sai kiểu bao bì hoặc sai nội dung lời nhắn so với đơn đã xác nhận.",
  "Mã QR do cửa hàng tạo không dẫn đến đúng đường liên kết bạn đã gửi.",
];
const NOT_COVERED = [
  "Hư hại do bảo quản không đúng hướng dẫn: nắng trực tiếp, nhiệt độ cao, tiếp xúc với nước.",
  "Thay đổi ý thích sau khi đã nhận hàng.",
  "Lời nhắn hoặc đường liên kết do khách hàng cung cấp sai.",
  "Khác biệt nhỏ về sắc độ màu giữa ảnh và sản phẩm thực tế.",
];
const CLAIM_STEPS = [
  "Liên hệ cửa hàng",
  "Gửi ảnh và mã đơn hàng",
  "Cửa hàng kiểm tra",
  "Đổi mới hoặc khắc phục",
];

/** Circular stamp with running text. */
function Seal({
  id,
  text,
  center,
  className = "",
}: {
  id: string;
  text: string;
  center: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 200 200" className={`ab-seal ${className}`} aria-hidden="true">
      <defs>
        <path id={id} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
      </defs>
      <circle cx="100" cy="100" r="96" />
      <circle cx="100" cy="100" r="58" />
      <text className="ab-seal-ring">
        <textPath href={`#${id}`} textLength="455">
          {text}
        </textPath>
      </text>
      <text x="100" y="108" textAnchor="middle" className="ab-seal-mid">
        {center}
      </text>
    </svg>
  );
}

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

  const sample = SIGNATURES["ivory-muse"].images.rect;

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

      {/* 05 — The promise of quality */}
      <section id="ab-promise" className="ab-promise" aria-labelledby="ab-promise-h">
        <div className="ab-wrap ab-promise-grid">
          <div className="ab-promise-side">
            <figure className="ab-promise-photo" data-ab>
              <img
                src={sample}
                alt="Một mẫu SIGNATURE BLOOM trong hộp mica chữ nhật"
                width={1046}
                height={1400}
                loading="lazy"
                decoding="async"
              />
            </figure>
            <Seal
              id="ab-seal-promise"
              text="THE PROMISE OF QUALITY · MADE TO BLOOM · "
              center="MTB"
              className="ab-promise-seal"
            />
          </div>
          <article className="ab-cert" data-ab>
            <header className="ab-head">
              <p className="ab-mark" data-ab>
                {"\u00a0THE PROMISE OF QUALITY"}
              </p>
              <h2 id="ab-promise-h" className="ab-h">
                WARRANTY <em>&amp;</em> PRODUCT COMMITMENT
              </h2>
            </header>
            <div className="ab-cert-cols">
              <div>
                <h3>
                  <i aria-hidden="true">✓</i> COVERED
                </h3>
                <ul>
                  {COVERED.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div data-kind="no">
                <h3>
                  <i aria-hidden="true">✕</i> NOT COVERED
                </h3>
                <ul>
                  {NOT_COVERED.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="ab-cert-terms">
              <p className="ab-cert-time">
                <strong>24</strong>
                <span>
                  giờ kể từ khi nhận hàng là thời hạn bạn cần thông báo cho cửa hàng khi phát hiện
                  vấn đề.
                </span>
              </p>
              <p className="ab-cert-cond">
                <b>Điều kiện tiếp nhận.</b> Sản phẩm còn nguyên bao bì mica, chưa qua sử dụng hay tự
                sửa chữa; có ảnh hoặc video chụp lúc nhận hàng và mã đơn hàng.
              </p>
            </div>
            <ol className="ab-flow" aria-label="Quy trình tiếp nhận và xử lý">
              {CLAIM_STEPS.map((s, i) => (
                <li key={s}>
                  <span>{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </article>
        </div>
      </section>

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
