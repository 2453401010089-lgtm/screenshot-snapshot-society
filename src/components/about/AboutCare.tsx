import { useEffect, useRef } from "react";

import box from "@/assets/about/care-box.webp";
import brush from "@/assets/about/care-brush.webp";
import card from "@/assets/about/care-card.webp";
import towel from "@/assets/about/care-towel.webp";

const STEPS = [
  {
    tag: "Hoa sáp trong mica",
    t: "Tránh nắng và nhiệt độ cao",
    d: "Ánh nắng trực tiếp và nhiệt độ cao làm màu hoa phai dần. Hãy đặt hoa ở nơi khô ráo, thoáng mát.",
  },
  {
    tag: "Hoa sáp trong mica",
    t: "Giữ khô ráo",
    d: "Nếu hộp mica dính nước, chỉ cần lau khô bên ngoài hộp. Hoa bên trong không bị ảnh hưởng.",
  },
  {
    tag: "Hoa sáp trong mica",
    t: "Vệ sinh thật nhẹ tay",
    d: "Dùng cọ hoặc khăn mềm lau nhẹ, và hạn chế để bụi bám trên hoa.",
  },
  {
    tag: "Bloom Card",
    t: "Tránh nước, tránh gập và ép",
    d: "Giấy gặp nước sẽ nhũn và không thể phục hồi, dù đã lau khô. Hãy giữ thiệp phẳng, không gập, không đè vật nặng.",
  },
] as const;

const DROPS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: ((i * 0.37) % 2.2).toFixed(2),
  dur: (0.8 + ((i * 13) % 7) / 10).toFixed(2),
}));
// dust specks sitting on the box; each lifts off when the brush reaches it (delay follows its x position)
const DUST = Array.from({ length: 46 }, (_, i) => {
  const left = 8 + ((i * 29 + (i % 3) * 7) % 84);
  return {
    left,
    top: 14 + ((i * 17 + (i % 5) * 11) % 68),
    size: 3 + (i % 5),
    lift: (2.3 + (left / 100) * 3.6 + (i % 4) * 0.05).toFixed(2),
    dx: ((i % 7) - 3) * 0.7,
  };
});

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** FLOWER CARE: one flower box and one Bloom Card play out each care rule as you scroll. */
export function AboutCare() {
  const track = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = track.current;
    const stage = el?.querySelector<HTMLElement>(".ab-cx-stage");
    const section = el?.closest<HTMLElement>(".ab-care");
    if (!el || !stage || !section) return;
    let raf = 0;
    let step = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = el.offsetHeight - stage.offsetHeight;
      const p = clamp(-r.top / Math.max(1, span));
      // step 0 = the room is still dark (the QR section's wine); the light comes on once the stage pins
      const s = r.top > 90 ? 0 : p < 0.25 ? 1 : p < 0.5 ? 2 : p < 0.75 ? 3 : 4;
      if (s !== step) {
        step = s;
        stage.dataset["step"] = String(s);
        section.dataset["step"] = String(s);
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
    <section id="ab-care" className="ab-care" data-step="0" aria-labelledby="ab-care-h">
      <div className="ab-cx-skywrap" aria-hidden="true">
        <div className="ab-cx-sky">
          <i className="ab-cx-l ab-cx-l1" />
          <i className="ab-cx-rays" />
          <i className="ab-cx-l ab-cx-l2" />
          <i className="ab-cx-streaks ab-cx-s1" />
          <i className="ab-cx-streaks ab-cx-s2" />
          <i className="ab-cx-l ab-cx-l3" />
          <i className="ab-cx-l ab-cx-l4" />
        </div>
      </div>
      <div className="ab-wrap ab-cx-head">
        <header className="ab-head ab-head-center">
          <p className="ab-mark" data-ab>
            BOTANICAL CARE CHART
          </p>
          <h2 id="ab-care-h" className="ab-h" data-ab>
            FLOWER CARE <em>guide</em>
          </h2>
        </header>
      </div>

      <div className="ab-cx" ref={track}>
        <div className="ab-cx-stage" data-step="0">
          <div className="ab-cx-textcol">
            {STEPS.map((s, i) => (
              <article key={s.t} className="ab-cx-step" data-n={i + 1}>
                <p className="ab-cx-tag">{s.tag}</p>
                <span className="ab-cx-no" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                  <small> / 04</small>
                </span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </article>
            ))}
            <p className="ab-cx-dots" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </p>
          </div>

          <div className="ab-cx-objcol" aria-hidden="true">
            <div className="ab-cx-obj">
              <span className="ab-cx-sun" />
              <div className="ab-cx-box" style={{ "--m": `url(${box})` } as React.CSSProperties}>
                <img className="ab-cx-base" src={box} alt="" />
                <img className="ab-cx-faded" src={box} alt="" />
                <span className="ab-cx-wet" />
                <span className="ab-cx-dirt" />
                {DUST.map((d, i) => (
                  <b
                    key={i}
                    className="ab-cx-dust"
                    style={
                      {
                        left: `${d.left}%`,
                        top: `${d.top}%`,
                        width: d.size,
                        height: d.size,
                        "--lift": `${d.lift}s`,
                        "--dx": `${d.dx}rem`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
              <div className="ab-cx-card">
                <img src={card} alt="" />
              </div>
              <div className="ab-cx-tool ab-cx-towel">
                <div>
                  <img src={towel} alt="" />
                </div>
              </div>
              <div className="ab-cx-tool ab-cx-brush">
                <div>
                  <img src={brush} alt="" />
                </div>
              </div>
              <div className="ab-cx-rain">
                {DROPS.map((d, i) => (
                  <i
                    key={i}
                    style={{
                      left: `${d.left}%`,
                      animationDelay: `${d.delay}s`,
                      animationDuration: `${d.dur}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
