import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  BUDGETS,
  matchBlooms,
  OCCASIONS,
  STYLES,
  type BloomStyle,
  type Occasion,
} from "@/lib/bloom-matcher";
import { formatVND } from "@/lib/catalog";

import { FlowerMark } from "./shared";

const QUESTIONS = ["Bạn tặng hoa nhân dịp nào?", "Bạn thích phong cách nào?", "Ngân sách của bạn là bao nhiêu?"];

/** A three-question gift finder over the real catalog. It never opens by itself. */
export function BloomMatcher() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const [style, setStyle] = useState<BloomStyle | null>(null);
  const [budget, setBudget] = useState<number | null>(null);
  const panel = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const restart = () => {
    setStep(0);
    setOccasion(null);
    setStyle(null);
    setBudget(null);
  };

  const result =
    step === 3 && occasion && style && budget !== null ? matchBlooms({ occasion, style, budget }) : null;

  return (
    <aside className="gh-matcher">
      {open && (
        <section ref={panel} className="gh-matcher-panel" role="dialog" aria-label="BLOOM MATCHER" tabIndex={-1}>
          <header>
            <FlowerMark className="gh-matcher-flower" />
            <div>
              <h2>BLOOM MATCHER</h2>
              <p>Ba câu hỏi nhỏ để tìm món quà hợp ý bạn.</p>
            </div>
            <button type="button" className="gh-matcher-close" onClick={() => setOpen(false)} aria-label="CLOSE BLOOM MATCHER">
              <X aria-hidden="true" />
            </button>
          </header>

          <div className="gh-matcher-body" key={step}>
            {step < 3 ? (
              <>
                <p className="gh-matcher-step">Câu {step + 1} / 3</p>
                <h3>{QUESTIONS[step]}</h3>
                <div className="gh-matcher-options" role="group" aria-label={QUESTIONS[step]}>
                  {step === 0 &&
                    OCCASIONS.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        aria-pressed={occasion === o.id}
                        onClick={() => {
                          setOccasion(o.id);
                          setStep(1);
                        }}
                      >
                        {o.label}
                      </button>
                    ))}
                  {step === 1 &&
                    STYLES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={style === s.id}
                        onClick={() => {
                          setStyle(s.id);
                          setStep(2);
                        }}
                      >
                        {s.label}
                      </button>
                    ))}
                  {step === 2 &&
                    BUDGETS.map((b) => (
                      <button key={b} type="button" aria-pressed={budget === b} onClick={() => setBudget(b)}>
                        Đến {formatVND(b)}
                      </button>
                    ))}
                </div>
              </>
            ) : (
              <>
                <p className="gh-matcher-step">Gợi ý dành cho bạn</p>
                {result && result.items.length > 0 ? (
                  <>
                    {!result.exact && (
                      <p className="gh-matcher-note">
                        Chưa có mẫu khớp hoàn toàn phong cách này trong ngân sách. Đây là những gợi ý gần
                        nhất cho dịp bạn chọn.
                      </p>
                    )}
                    <ul className="gh-matcher-results">
                      {result.items.map((item) => (
                        <li key={item.key}>
                          <img src={item.image} alt="" loading="lazy" width={96} height={128} />
                          <div>
                            <p className="gh-matcher-line">{item.lineName}</p>
                            <h3>{item.name}</h3>
                            <p className="gh-matcher-meta">
                              {item.packagingLabel ? `${item.packagingLabel} · ` : ""}
                              {formatVND(item.price)}
                            </p>
                            <Link to="/shop" search={{ line: item.line }} className="gh-matcher-link">
                              VIEW IN SHOP <ArrowRight aria-hidden="true" />
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="gh-matcher-note">
                    Chưa có mẫu nào phù hợp với lựa chọn này. Bạn hãy thử một mức ngân sách khác nhé.
                  </p>
                )}
              </>
            )}
          </div>

          <footer>
            {step > 0 && (
              <button type="button" className="gh-matcher-back" onClick={() => setStep(step - 1)}>
                <ArrowLeft aria-hidden="true" /> BACK
              </button>
            )}
            {step === 2 && (
              <button type="button" className="gh-btn gh-matcher-go" disabled={budget === null} onClick={() => setStep(3)}>
                SEE MY BLOOMS
              </button>
            )}
            {step === 3 && (
              <button type="button" className="gh-matcher-back gh-matcher-restart" onClick={restart}>
                <RotateCcw aria-hidden="true" /> START OVER
              </button>
            )}
          </footer>
        </section>
      )}
      <button
        type="button"
        className="gh-matcher-toggle"
        aria-expanded={open}
        aria-label={open ? "CLOSE BLOOM MATCHER" : "BLOOM MATCHER"}
        title="BLOOM MATCHER"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X aria-hidden="true" /> : <FlowerMark />}
      </button>
    </aside>
  );
}
