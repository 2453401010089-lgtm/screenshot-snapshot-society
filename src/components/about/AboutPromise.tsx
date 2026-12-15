import { useEffect, useRef } from "react";
import canopy from "@/assets/about/promise-canopy.webp";

const SUPPORTED = [
  "Hư hỏng khi vận chuyển: mica nứt vỡ, hoa rơi gãy, thiệp rách hoặc ướt.",
  "Giao sai mẫu, sai loại hoa hoặc sai bao bì so với đơn đã xác nhận.",
  "Không đúng yêu cầu cá nhân hóa đã được xác nhận.",
  "Mã QR do cửa hàng tạo không dẫn đúng liên kết bạn đã gửi.",
];
const EXCLUDED = [
  "Bảo quản sai cách: nắng trực tiếp, nhiệt độ cao, thiệp dính nước.",
  "Đổi ý sau khi nhận hàng. Sản phẩm cá nhân hóa không đổi trả vì đổi sở thích, trừ khi có lỗi hoặc sai khác với thỏa thuận.",
  "Lời nhắn hoặc liên kết do khách hàng cung cấp bị sai.",
  "Khác biệt nhẹ về sắc độ màu giữa ảnh và sản phẩm thực tế.",
];
const CONDITIONS = [
  "Sản phẩm còn nguyên bao bì mica.",
  "Chưa qua sử dụng hay tự sửa chữa.",
  "Có ảnh hoặc video lúc mở hàng, kèm mã đơn hàng.",
];
const STEPS = [
  "Liên hệ cửa hàng",
  "Gửi ảnh và mã đơn hàng",
  "Cửa hàng kiểm tra",
  "Đổi sản phẩm, khắc phục lỗi hoặc hoàn tiền tùy tình trạng",
] as const;

const TILT = [-4, 3, -2, 4];

/** Warranty as a printed, stamped slip that rises out of a printer slot. */
const LEAF_COLORS = ["#8cb83a", "#a6c94a", "#6e9a2c", "#b7d45e", "#7fae35"];
const WIND_LEAVES = Array.from({ length: 16 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    t: Math.round(6 + r(1) * 84),
    s: Math.round(34 + r(2) * 30),
    c: LEAF_COLORS[Math.floor(r(3) * LEAF_COLORS.length)] as string,
    of: Math.round(r(4) * 70) / 100,
    w: Math.round(25 + r(5) * 20) / 100,
    dy: Math.round((r(6) - 0.4) * 160),
    r0: Math.round(r(7) * 360),
    r1: Math.round(r(8) * 720 - 180),
  };
});

export function AboutPromise() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const windRef = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = windRef.current;
    const sec = box?.closest("section");
    if (!box || !sec) return;
    const leaves = Array.from(box.children) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const span = Math.max(1, sec.offsetHeight - vh);
      const p = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / span));
      leaves.forEach((el, i) => {
        const l = WIND_LEAVES[i];
        if (!l) return;
        const k = Math.min(1, Math.max(0, (p - l.of) / l.w));
        const x = -0.06 * vw + 1.12 * vw * k;
        const y = l.dy * Math.sin(k * Math.PI) - l.dy * 0.3 * k;
        const rot = l.r0 + (l.r1 - l.r0) * k;
        el.style.opacity = String(Math.min(1, k * 8, (1 - k) * 8) * 0.95);
        el.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const t = track.current;
    const s = stage.current;
    const c = clip.current;
    const p = sheet.current;
    if (!t || !s || !c || !p) return;
    const root = t.parentElement as HTMLElement;
    const items = Array.from(p.querySelectorAll<HTMLElement>("[data-pm]"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      root.setAttribute("data-static", "");
      items.forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    let raf = 0;
    const measure = () => {
      t.style.height = `${s.offsetHeight + p.offsetHeight * 1.05}px`;
      update();
    };
    const update = () => {
      raf = 0;
      const max = t.offsetHeight - s.offsetHeight;
      const pin = parseFloat(getComputedStyle(s).top) || 0;
      const k = Math.min(1, Math.max(0, (pin - t.getBoundingClientRect().top) / max));
      const ch = c.offsetHeight;
      const y = ch - k * p.offsetHeight;
      p.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      const lim = c.getBoundingClientRect().bottom - ch * 0.16;
      for (const el of items) {
        const on = el.getBoundingClientRect().top < lim;
        if (on !== el.hasAttribute("data-in")) el.toggleAttribute("data-in", on);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(p);
    ro.observe(s);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section id="ab-promise" className="ab-pm" aria-labelledby="ab-promise-h">
      <div className="ab-pm-bgwrap" aria-hidden="true">
        <div className="ab-pm-bg">
          <img className="ab-pm-canopy" src={canopy} alt="" />
          <div className="ab-pm-wind" ref={windRef}>
            {WIND_LEAVES.map((l, i) => (
              <i
                key={i}
                style={{ "--t": `${l.t}%`, "--s": `${l.s}px`, "--c": l.c } as React.CSSProperties}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="ab-pm-track" ref={track}>
        <div className="ab-pm-stage" ref={stage}>
          <div className="ab-pm-clip" ref={clip}>
            <div className="ab-pm-sheet" ref={sheet}>
              <article className="ab-pm-paper">
                <header className="ab-pm-head">
                  <p className="ab-pm-kicker">MADE TO BLOOM · PHIẾU CAM KẾT</p>
                  <p className="ab-mark">THE PROMISE OF QUALITY</p>
                  <h2 id="ab-promise-h" className="ab-h">
                    WARRANTY <em>&amp;</em> PRODUCT COMMITMENT
                  </h2>
                </header>

                <div className="ab-pm-part">
                  <h3 className="ab-pm-h">Được hỗ trợ</h3>
                  <ul className="ab-pm-list">
                    {SUPPORTED.map((t, i) => (
                      <li key={t} data-pm style={{ "--r": `${TILT[i]}deg` } as React.CSSProperties}>
                        <span>{t}</span>
                        <b className="ab-pm-stamp" aria-hidden="true">
                          ✓ ĐƯỢC
                          <br />
                          HỖ TRỢ
                        </b>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="ab-pm-part ab-pm-no">
                  <h3 className="ab-pm-h">Không áp dụng</h3>
                  <ul className="ab-pm-list">
                    {EXCLUDED.map((t) => (
                      <li key={t} data-pm>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                  <b className="ab-pm-ghost" data-pm aria-hidden="true">
                    KHÔNG ÁP DỤNG
                  </b>
                </div>

                <div className="ab-pm-part">
                  <h3 className="ab-pm-h">Điều kiện tiếp nhận</h3>
                  <ul className="ab-pm-list ab-pm-ticks">
                    {CONDITIONS.map((t) => (
                      <li key={t} data-pm>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <rect x="2.5" y="2.5" width="19" height="19" rx="3" />
                          <path d="M6.5 12.5l3.8 3.8 7.4-8.6" />
                        </svg>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="ab-pm-part">
                  <h3 className="ab-pm-h">Cách xử lý</h3>
                  <ol className="ab-pm-steps" aria-label="Quy trình tiếp nhận và xử lý">
                    {STEPS.map((t, i) => (
                      <li key={t} data-pm style={{ "--i": i } as React.CSSProperties}>
                        <i aria-hidden="true">{i + 1}</i>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <footer className="ab-pm-foot" data-pm>
                  <p>MADE TO BLOOM</p>
                  <div className="ab-pm-wax" aria-hidden="true">
                    <svg viewBox="0 0 200 200">
                      <defs>
                        <path
                          id="ab-pm-ring"
                          d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0"
                        />
                      </defs>
                      <path
                        className="ab-pm-blob"
                        d="M100 6c14 0 20 10 33 12s26-1 33 11 3 24 10 36 20 20 17 34-16 18-19 31 0 28-12 36-24 2-36 9-21 21-35 21-23-14-35-21-24-1-36-9-9-23-12-36-16-17-19-31 6-22 17-34 3-23 10-36 20-10 33-11 19-12 33-12z"
                      />
                      <circle cx="100" cy="100" r="80" />
                      <circle cx="100" cy="100" r="50" />
                      <text className="ab-pm-ringtxt">
                        <textPath href="#ab-pm-ring" textLength="430">
                          THE PROMISE OF QUALITY · MADE TO BLOOM ·
                        </textPath>
                      </text>
                      <text x="100" y="110" textAnchor="middle" className="ab-pm-mid">
                        MTB
                      </text>
                    </svg>
                  </div>
                </footer>
              </article>
            </div>
          </div>
          <div className="ab-pm-slot" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
