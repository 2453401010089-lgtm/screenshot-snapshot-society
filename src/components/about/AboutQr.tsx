import { useEffect, useRef, type ReactNode } from "react";

import qrtag from "@/assets/about/about-qrtag.webp.asset.json";
import hats from "@/assets/about/mem-hats.webp";
import lantern from "@/assets/about/mem-lantern.webp";
import flags from "@/assets/about/mem-flags.webp";
import lotus from "@/assets/about/mem-lotus.webp";
import market from "@/assets/about/mem-market.webp";
import train from "@/assets/about/mem-train.webp";
import bride from "@/assets/story/touch-bride.webp";
import cake from "@/assets/story/touch-cake.webp";
import candle from "@/assets/story/touch-candle.webp";
import grad from "@/assets/story/touch-grad.webp";
import picnic from "@/assets/story/touch-picnic.webp";

const STEPS = [
  { t: "Tìm mã QR", d: "Mã QR được đính kèm trên sản phẩm, in trên một thẻ nhỏ." },
  { t: "Mở camera", d: "Mở camera điện thoại, Zalo hoặc một ứng dụng quét mã QR bất kỳ." },
  {
    t: "Quét và nhấn liên kết",
    d: "Đưa mã vào giữa khung hình, rồi nhấn vào đường liên kết hiển thị.",
  },
  {
    t: "Xem lại kỷ niệm",
    d: "Nội dung kỷ niệm mà người tặng đã gửi trước đó sẽ mở ra trên điện thoại.",
  },
];

const HELP = [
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
  {
    t: "Mã do cửa hàng tạo bị lỗi",
    d: "Nếu mã QR do cửa hàng tạo hoặc đính kèm không dẫn đến đúng liên kết bạn đã gửi, cửa hàng sẽ hỗ trợ kiểm tra và khắc phục.",
  },
];

// the photos that fly out of the phone: [photo, x (rem), y (rem), tilt (deg)] around the phone's centre
const MOMENTS = [
  [hats, -12.5, -10, -8],
  [market, 12.5, -11, 7],
  [flags, -13.5, 4, 5],
  [train, 13, 3, -6],
  [lotus, 8, -15.5, 3],
] as const;

// every photo the sample memory page shows, one after another
const ALBUM = [candle, hats, picnic, market, cake, flags, bride, train, grad, lotus, lantern];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Decorative stand-in for a QR code; it encodes nothing and is hidden from assistive technology. */
function QrMotif({ className }: { className?: string }) {
  const cells: ReactNode[] = [];
  const size = 13;
  const finder = (x: number, y: number) =>
    (x < 3 && y < 3) || (x > size - 4 && y < 3) || (x < 3 && y > size - 4);
  const moat = (x: number, y: number) =>
    (x < 4 && y < 4) || (x > size - 5 && y < 4) || (x < 4 && y > size - 5);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const on = finder(x, y) || (!moat(x, y) && (x * 7 + y * 13 + x * y) % 3 === 0);
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className={className}
      shapeRendering="crispEdges"
    >
      {cells}
    </svg>
  );
}

/** QR MEMORY guide: the phone stays put while the four steps are played out on its screen as you scroll. */
export function AboutQr() {
  const track = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = track.current;
    const stage = el?.querySelector<HTMLElement>(".ab-qx-stage");
    if (!el || !stage) return;
    let raf = 0;
    let step = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = el.offsetHeight - stage.offsetHeight;
      const p = clamp(-r.top / Math.max(1, span));
      const s = p < 0.2 ? 1 : p < 0.44 ? 2 : p < 0.68 ? 3 : 4;
      if (s !== step) {
        step = s;
        stage.dataset["step"] = String(s);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="ab-qr" className="ab-qr" aria-labelledby="ab-qr-h">
      <div className="ab-wrap ab-qx-head">
        <header className="ab-head">
          <p className="ab-mark" data-ab>
            THE DIGITAL MEMORY INSTRUCTION BOARD
          </p>
          <h2 id="ab-qr-h" className="ab-h" data-ab>
            QR MEMORY <em>guide</em>
          </h2>
        </header>
      </div>

      <div className="ab-qx" ref={track}>
        <div className="ab-qx-stage" data-step="1">
          <div className="ab-qx-phonecol">
            {MOMENTS.map(([src, x, y, r], i) => (
              <span
                key={i}
                className="ab-qx-m"
                aria-hidden="true"
                style={
                  {
                    "--x": `${x}rem`,
                    "--y": `${y}rem`,
                    "--r": `${r}deg`,
                    "--i": i,
                  } as React.CSSProperties
                }
              >
                <span>
                  <img src={src} alt="" loading="lazy" decoding="async" />
                </span>
              </span>
            ))}

            <div className="ab-qx-phonewrap">
              <div
                className="ab-phone"
                role="img"
                aria-label="Điện thoại đang quét mã QR gắn trên món quà"
              >
                <div className="ab-phone-screen">
                  <img
                    className="ab-qx-cam"
                    src={qrtag.url}
                    alt=""
                    width={1000}
                    height={1250}
                    decoding="async"
                  />
                  <span className="ab-scan" aria-hidden="true">
                    <i />
                  </span>
                  <span className="ab-phone-link" aria-hidden="true">
                    Mở liên kết kỷ niệm
                  </span>
                  <div className="ab-qx-mem" aria-hidden="true">
                    <p>KỶ NIỆM MẪU</p>
                    <div
                      className="ab-qx-pic"
                      style={{ "--n": ALBUM.length } as React.CSSProperties}
                    >
                      {ALBUM.map((src, i) => (
                        <img key={i} src={src} alt="" style={{ "--i": i } as React.CSSProperties} />
                      ))}
                    </div>
                    <q>Mãi nhớ ngày hôm nay.</q>
                  </div>
                </div>
              </div>
              <div className="ab-qx-chip" aria-hidden="true">
                <QrMotif className="ab-qr-code" />
                <span>QR MEMORY</span>
              </div>
            </div>
          </div>

          <div className="ab-qx-textcol">
            <ol className="ab-qx-steps">
              {STEPS.map((s, i) => (
                <li key={s.t} data-n={i + 1}>
                  <span className="ab-qx-no">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{s.t}</h3>
                    <p>{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="ab-qx-dots" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </p>
          </div>
        </div>
      </div>

      <div className="ab-wrap ab-qx-foot">
        <div className="ab-help" id="ab-support">
          <h3 className="ab-help-h" data-ab>
            TROUBLESHOOTING
          </h3>
          <div className="ab-help-grid">
            {HELP.map((h) => (
              <div key={h.t} className="ab-help-item" data-ab>
                <h4>{h.t}</h4>
                <p>{h.d}</p>
              </div>
            ))}
          </div>
          <p className="ab-help-contact" data-ab>
            Vẫn gặp sự cố? Hãy liên hệ để được hỗ trợ: <a href="tel:0909123456">0909 123 456</a>{" "}
            hoặc <a href="mailto:hello@madetobloom.vn">hello@madetobloom.vn</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
