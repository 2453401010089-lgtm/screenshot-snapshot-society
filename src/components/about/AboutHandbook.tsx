import { Brush, Droplets, Feather, SunMedium, Thermometer, Wind } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import care from "@/assets/about/about-care.webp.asset.json";
import cover from "@/assets/about/about-cover.webp.asset.json";
import message from "@/assets/about/about-message.webp.asset.json";
import packing from "@/assets/about/about-packing.webp.asset.json";
import plate from "@/assets/about/about-plate.webp.asset.json";
import qrtag from "@/assets/about/about-qrtag.webp.asset.json";
import making from "@/assets/story/story-making.webp.asset.json";
import {
  MESSAGE_FONTS,
  MESSAGE_FONT_ORDER,
  PACKAGING,
  PACKAGING_ORDER,
  PERSONAL_MESSAGE_MAX_LENGTH,
  QR_MEMORY_PRICE,
  SIGNATURES,
  formatVND,
} from "@/lib/catalog";
import {
  DELIVERY_END_HOUR,
  DELIVERY_START_HOUR,
  FREE_SHIPPING_RADIUS_KM,
  MIN_LEAD_TIME_HOURS,
  STANDARD_SHIPPING_FEE,
  STORE_ADDRESS,
} from "@/lib/delivery";

/** Contents of the handbook; ids double as in-page anchors. */
const CONTENTS = [
  { no: "01", id: "ab-brand", name: "ABOUT MADE TO BLOOM" },
  { no: "02", id: "ab-qr", name: "QR MEMORY GUIDE" },
  { no: "03", id: "ab-care", name: "FLOWER CARE GUIDE" },
  { no: "04", id: "ab-ship", name: "SHIPPING & DELIVERY" },
  { no: "05", id: "ab-promise", name: "WARRANTY & PRODUCT COMMITMENT" },
  { no: "06", id: "ab-touch", name: "PERSONALIZATION GUIDE" },
] as const;

const QR_STEPS = [
  { t: "Tìm mã QR", d: "Mã QR được đính kèm trên sản phẩm, in trên một thẻ nhỏ." },
  { t: "Mở camera", d: "Mở camera điện thoại hoặc một ứng dụng quét mã QR bất kỳ." },
  { t: "Quét và nhấn liên kết", d: "Đưa mã vào giữa khung hình, rồi nhấn vào đường liên kết hiển thị." },
  { t: "Xem lại kỷ niệm", d: "Nội dung kỷ niệm mà người tặng đã gửi trước đó sẽ mở ra trên điện thoại." },
];

const QR_HELP = [
  {
    t: "Mã QR không quét được",
    d: "Lau nhẹ bề mặt thẻ, đưa sản phẩm ra nơi đủ sáng và giữ điện thoại cách mã khoảng một gang tay. Nếu vẫn chưa được, hãy thử một ứng dụng quét mã khác.",
  },
  {
    t: "Đường liên kết không mở được",
    d: "Kiểm tra kết nối mạng, sau đó thử mở lại đường liên kết bằng một trình duyệt khác trên điện thoại.",
  },
  {
    t: "Nội dung không hiển thị",
    d: "Nội dung có thể đã được người gửi đổi quyền xem hoặc gỡ xuống. Hãy nhắn người tặng kiểm tra lại quyền chia sẻ của đường liên kết.",
  },
];

const KEEP = [
  { icon: SunMedium, t: "Tránh nắng trực tiếp", d: "Không đặt hoa dưới ánh nắng trực tiếp.", side: "l" },
  { icon: Thermometer, t: "Tránh nhiệt độ cao", d: "Không để hoa trong môi trường có nhiệt độ cao.", side: "l" },
  { icon: Droplets, t: "Không tiếp xúc với nước", d: "Không để hoa tiếp xúc trực tiếp với nước.", side: "r" },
  { icon: Wind, t: "Khô ráo, thoáng mát", d: "Bảo quản sản phẩm ở nơi khô ráo, thoáng mát.", side: "r" },
] as const;

const JOURNEY = [
  { t: "Chuẩn bị đơn hàng", d: "Cửa hàng xác nhận mẫu, lời nhắn và thời gian giao bạn đã chọn." },
  { t: "Đóng gói", d: "Sản phẩm được đặt trong đúng bao bì mica của mẫu và kiểm tra lại trước khi rời tiệm." },
  { t: "Vận chuyển", d: "Món quà được mang đi từ cửa hàng tại Tân Định, giữ thẳng đứng suốt quãng đường." },
  { t: "Giao đến người nhận", d: "Trao tận tay tại địa chỉ nhận trong khung giờ đã được xác nhận." },
];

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
const CLAIM_STEPS = ["Liên hệ cửa hàng", "Gửi ảnh và mã đơn hàng", "Cửa hàng kiểm tra", "Đổi mới hoặc khắc phục"];

function Mark({ no, children }: { no: string; children: ReactNode }) {
  return (
    <p className="ab-mark" data-ab>
      <span>N° {no}</span>
      {children}
    </p>
  );
}

/** Decorative stand-in for a QR code; it encodes nothing and is hidden from assistive technology. */
function QrMotif({ className }: { className?: string }) {
  const cells: ReactNode[] = [];
  const size = 13;
  const finder = (x: number, y: number) => (x < 3 && y < 3) || (x > size - 4 && y < 3) || (x < 3 && y > size - 4);
  const moat = (x: number, y: number) => (x < 4 && y < 4) || (x > size - 5 && y < 4) || (x < 4 && y > size - 5);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const on = finder(x, y) || (!moat(x, y) && (x * 7 + y * 13 + x * y) % 3 === 0);
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className={className} shapeRendering="crispEdges">
      {cells}
    </svg>
  );
}

/** Circular stamp with running text. */
function Seal({ id, text, center, className = "" }: { id: string; text: string; center: string; className?: string }) {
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

  const fee = formatVND(STANDARD_SHIPPING_FEE);
  const hours = `${String(DELIVERY_START_HOUR).padStart(2, "0")}:00 – ${DELIVERY_END_HOUR}:00`;
  const sample = SIGNATURES["ivory-muse"].images.rect;

  return (
    <div className="ab" ref={root}>
      {/* 01 — The brand identity cover */}
      <section id="ab-brand" className="ab-cover" aria-labelledby="ab-title">
        <div className="ab-cover-panel" aria-hidden="true" />
        <img className="ab-cover-plate" src={plate.url} alt="" width={1000} height={1333} decoding="async" />
        <div className="ab-cover-grid">
          <p className="ab-cover-tag">
            <span>BRAND HANDBOOK</span>
            <span>SCENTED WAX FLOWERS</span>
          </p>
          <h1 id="ab-title" className="ab-title">
            <span className="ab-title-about">ABOUT</span>
            <span>MADE</span>
            <span className="ab-title-to">TO</span>
            <span>BLOOM</span>
          </h1>
          <figure className="ab-cover-photo" data-ab>
            <img
              src={cover.url}
              alt="Những bông hoa sáp màu hồng phấn, burgundy và ngà trên nền giấy"
              width={1000}
              height={1333}
              fetchPriority="high"
              decoding="async"
            />
            <figcaption>
              <span>Fig. 01</span> hoa sáp có hương thơm
            </figcaption>
            <Seal id="ab-seal-cover" text="BLOOM YOUR FEELINGS · BLOOM YOUR FEELINGS · " center="MTB" className="ab-cover-seal" />
          </figure>
          <div className="ab-cover-text">
            <p className="ab-slogan">Bloom your feelings</p>
            <p className="ab-lead">
              MADE TO BLOOM là thương hiệu quà tặng hoa mang tính nghệ thuật, tập trung vào hoa sáp có hương thơm và
              những món quà được thiết kế từ hoa.
            </p>
            <ul className="ab-values">
              <li>
                <span>a.</span>Đề cao cảm xúc của người tặng và người nhận.
              </li>
              <li>
                <span>b.</span>Mỗi món quà đều có thể mang dấu ấn cá nhân.
              </li>
              <li>
                <span>c.</span>Được làm ra để lưu giữ kỷ niệm lâu dài.
              </li>
            </ul>
          </div>
        </div>
        <nav className="ab-contents" aria-label="CONTENTS">
          <p>CONTENTS</p>
          <ol>
            {CONTENTS.slice(1).map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`}>
                  <span>{c.no}</span>
                  {c.name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </section>

      {/* 02 — The digital memory instruction board */}
      <section id="ab-qr" className="ab-qr" aria-labelledby="ab-qr-h">
        <div className="ab-wrap">
          <header className="ab-head">
            <Mark no="02">THE DIGITAL MEMORY INSTRUCTION BOARD</Mark>
            <h2 id="ab-qr-h" className="ab-h" data-ab>
              QR MEMORY <em>guide</em>
            </h2>
          </header>
          <div className="ab-qr-board">
            <div className="ab-qr-stage" data-ab>
              <div className="ab-phone" role="img" aria-label="Điện thoại đang quét mã QR gắn trên món quà">
                <div className="ab-phone-screen">
                  <img src={qrtag.url} alt="" width={1000} height={1250} loading="lazy" decoding="async" />
                  <span className="ab-scan" aria-hidden="true">
                    <i />
                  </span>
                  <span className="ab-phone-link" aria-hidden="true">
                    Mở liên kết kỷ niệm
                  </span>
                </div>
              </div>
              <div className="ab-qr-chip" aria-hidden="true">
                <QrMotif className="ab-qr-code" />
                <span>QR MEMORY</span>
              </div>
              <span className="ab-qr-note ab-qr-note-a" aria-hidden="true">
                thẻ QR trên sản phẩm
              </span>
              <span className="ab-qr-note ab-qr-note-b" aria-hidden="true">
                khung quét của camera
              </span>
            </div>
            <ol className="ab-steps">
              {QR_STEPS.map((s, i) => (
                <li key={s.t} data-ab style={{ transitionDelay: `${i * 90}ms` }}>
                  <span className="ab-step-no">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{s.t}</h3>
                    <p>{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="ab-help" id="ab-support">
            <h3 className="ab-help-h" data-ab>
              TROUBLESHOOTING
            </h3>
            <div className="ab-help-grid">
              {QR_HELP.map((h) => (
                <div key={h.t} className="ab-help-item" data-ab>
                  <h4>{h.t}</h4>
                  <p>{h.d}</p>
                </div>
              ))}
            </div>
            <p className="ab-help-contact" data-ab>
              Vẫn gặp sự cố? Hãy liên hệ để được hỗ trợ: <a href="tel:0909123456">0909 123 456</a> hoặc{" "}
              <a href="mailto:hello@madetobloom.vn">hello@madetobloom.vn</a>.
            </p>
          </div>
        </div>
      </section>

      {/* 03 — Botanical care chart */}
      <section id="ab-care" className="ab-care" aria-labelledby="ab-care-h">
        <img className="ab-care-plate" src={plate.url} alt="" width={1000} height={1333} loading="lazy" decoding="async" />
        <div className="ab-wrap">
          <header className="ab-head ab-head-center">
            <Mark no="03">BOTANICAL CARE CHART</Mark>
            <h2 id="ab-care-h" className="ab-h" data-ab>
              FLOWER CARE <em>guide</em>
            </h2>
          </header>
          <div className="ab-chart">
            <p className="ab-chart-label" data-ab>
              STORAGE
            </p>
            <figure className="ab-specimen" data-ab>
              <img src={care.url} alt="Cận cảnh một bông hoa hồng sáp màu hồng phấn" width={900} height={900} loading="lazy" decoding="async" />
              <figcaption>
                <span>Fig. 03</span> cánh hoa sáp, phóng to
              </figcaption>
            </figure>
            {KEEP.map((k, i) => (
              <div key={k.t} className="ab-note" data-side={k.side} data-n={i + 1} data-ab>
                <k.icon aria-hidden="true" strokeWidth={1.2} />
                <h3>{k.t}</h3>
                <p>{k.d}</p>
              </div>
            ))}
          </div>
          <div className="ab-clean" data-ab>
            <p className="ab-chart-label">CLEANING</p>
            <div className="ab-clean-row">
              <div>
                <Feather aria-hidden="true" strokeWidth={1.2} />
                <h3>Hạn chế bụi bám</h3>
                <p>Hạn chế để bụi bẩn bám trên hoa.</p>
              </div>
              <span className="ab-clean-rule" aria-hidden="true" />
              <div>
                <Brush aria-hidden="true" strokeWidth={1.2} />
                <h3>Vệ sinh thật nhẹ tay</h3>
                <p>Vệ sinh nhẹ nhàng bằng cọ mềm hoặc dụng cụ phù hợp.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — The journey of a bloom */}
      <section id="ab-ship" className="ab-ship" aria-labelledby="ab-ship-h">
        <div className="ab-wrap">
          <header className="ab-head">
            <Mark no="04">THE JOURNEY OF A BLOOM</Mark>
            <h2 id="ab-ship-h" className="ab-h" data-ab>
              SHIPPING <em>&amp;</em> DELIVERY
            </h2>
          </header>
          <div className="ab-ship-photos">
            <figure className="ab-ship-photo ab-ship-photo-a" data-ab>
              <img src={making.url} alt="Đôi tay đang sắp đặt hoa trên bàn làm việc" width={1100} height={734} loading="lazy" decoding="async" />
            </figure>
            <figure className="ab-ship-photo ab-ship-photo-b" data-ab>
              <img src={packing.url} alt="Đôi tay đặt hộp mica tròn vào hộp giấy lót giấy lụa" width={1300} height={867} loading="lazy" decoding="async" />
            </figure>
          </div>
          <div className="ab-route">
            <svg className="ab-route-line" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,110 C150,10 250,150 400,80 S650,20 800,90 1050,150 1200,50" />
            </svg>
            <ol>
              {JOURNEY.map((j, i) => (
                <li key={j.t} data-ab style={{ transitionDelay: `${i * 110}ms` }}>
                  <span className="ab-stop">{i + 1}</span>
                  <h3>{j.t}</h3>
                  <p>{j.d}</p>
                </li>
              ))}
            </ol>
          </div>
          <dl className="ab-facts">
            <div data-ab>
              <dt>DELIVERY AREA</dt>
              <dd>
                <strong>TP. Hồ Chí Minh</strong>
                Hiện chỉ nhận giao đến địa chỉ tại TP. Hồ Chí Minh, xuất phát từ {STORE_ADDRESS}.
              </dd>
            </div>
            <div data-ab>
              <dt>DELIVERY TIME</dt>
              <dd>
                <strong>{hours}</strong>
                Giao mỗi ngày theo ngày và giờ bạn chọn. Đơn giao trong ngày cần đặt trước ít nhất {MIN_LEAD_TIME_HOURS} giờ;
                thời gian giao sẽ được cửa hàng xác nhận lại.
              </dd>
            </div>
            <div data-ab>
              <dt>SHIPPING FEE</dt>
              <dd>
                <strong>0đ · {fee}</strong>
                Miễn phí trong bán kính {FREE_SHIPPING_RADIUS_KM} km tính từ cửa hàng; ngoài {FREE_SHIPPING_RADIUS_KM} km là {fee} cho
                mỗi đơn hàng.
              </dd>
            </div>
          </dl>
          <aside className="ab-transit" data-ab>
            <h3>IN TRANSIT</h3>
            <div>
              <p>
                <b>Quy cách đóng gói.</b> Mỗi sản phẩm được giao trong chính bao bì mica của mẫu —{" "}
                {PACKAGING_ORDER.map((p) => PACKAGING[p].label.toLowerCase()).join(", ")} — để hoa được che chắn và giữ nguyên dáng.
              </p>
              <p>
                <b>Khi đơn hàng đến chậm.</b> Nếu quá khung giờ đã xác nhận mà bạn chưa nhận được hàng, hãy liên hệ cửa hàng để
                được cập nhật tình trạng đơn.
              </p>
              <p>
                <b>Khi sản phẩm gặp vấn đề.</b> Hãy chụp ảnh sản phẩm ngay lúc nhận và gửi cho cửa hàng; cách xử lý được nêu ở
                phần <a href="#ab-promise">WARRANTY &amp; PRODUCT COMMITMENT</a>.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* 05 — The promise of quality */}
      <section id="ab-promise" className="ab-promise" aria-labelledby="ab-promise-h">
        <div className="ab-wrap ab-promise-grid">
          <div className="ab-promise-side">
            <figure className="ab-promise-photo" data-ab>
              <img src={sample} alt="Một mẫu SIGNATURE BLOOM trong hộp mica chữ nhật" width={1046} height={1400} loading="lazy" decoding="async" />
            </figure>
            <Seal id="ab-seal-promise" text="THE PROMISE OF QUALITY · MADE TO BLOOM · " center="MTB" className="ab-promise-seal" />
          </div>
          <article className="ab-cert" data-ab>
            <header className="ab-head">
              <Mark no="05">THE PROMISE OF QUALITY</Mark>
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
                  giờ kể từ khi nhận hàng là thời hạn bạn cần thông báo cho cửa hàng khi phát hiện vấn đề.
                </span>
              </p>
              <p className="ab-cert-cond">
                <b>Điều kiện tiếp nhận.</b> Sản phẩm còn nguyên bao bì mica, chưa qua sử dụng hay tự sửa chữa; có ảnh hoặc video
                chụp lúc nhận hàng và mã đơn hàng.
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
            <Mark no="06">THE ART OF PERSONAL TOUCH</Mark>
            <h2 id="ab-touch-h" className="ab-h" data-ab>
              PERSONALIZATION <em>guide</em>
            </h2>
          </header>
          <div className="ab-duo">
            <article className="ab-svc ab-svc-msg">
              <figure className="ab-svc-photo" data-ab>
                <img src={message.url} alt="Bàn tay viết lời nhắn bằng bút trắng lên hộp mica" width={1000} height={1250} loading="lazy" decoding="async" />
              </figure>
              <div className="ab-svc-text" data-ab>
                <h3>PERSONAL MESSAGE</h3>
                <p>
                  Bạn gửi lời nhắn riêng, cửa hàng sẽ viết lên sản phẩm bằng bút màu trắng. Bạn có thể chọn kiểu chữ phù hợp
                  với cảm xúc muốn gửi.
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
                    <span style={{ fontFamily: MESSAGE_FONTS[id].cssFamily }}>{MESSAGE_FONTS[id].sample}</span>
                    <small>{MESSAGE_FONTS[id].label}</small>
                  </p>
                ))}
              </div>
            </article>

            <svg className="ab-thread" viewBox="0 0 200 600" preserveAspectRatio="none" aria-hidden="true">
              <path d="M100,0 C20,120 180,220 100,320 S40,500 100,600" />
            </svg>

            <article className="ab-svc ab-svc-qr">
              <figure className="ab-svc-photo" data-ab>
                <img src={qrtag.url} alt="Thẻ mã QR buộc ruy băng trên túi mica có quai" width={1000} height={1250} loading="lazy" decoding="async" />
              </figure>
              <div className="ab-svc-text" data-ab>
                <h3>QR MEMORY</h3>
                <p>
                  Bạn cung cấp đường liên kết đến video, hình ảnh, album, bài hát hoặc một nội dung kỷ niệm. Cửa hàng tạo mã QR và
                  đính kèm vào sản phẩm.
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
