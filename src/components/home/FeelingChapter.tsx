import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { formatVND } from "@/lib/catalog";
import { feelingProduct, FEELINGS, type FeelingId } from "@/lib/home-feelings";

import { ChapterLabel, CHAPTERS, vars } from "./shared";

const SHIFTS = [0, 2.6, 0.9, 3.8];

/** 02 — FIND YOUR FEELING: four feelings, each answered by one real piece from the catalog. */
export function FeelingChapter() {
  const [selected, setSelected] = useState<FeelingId>("love");
  const [shown, setShown] = useState<FeelingId>("love");
  const [phase, setPhase] = useState<"in" | "out">("in");
  const timer = useRef<number | undefined>(undefined);
  const section = useRef<HTMLElement | null>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Fetch the three other portraits just before the chapter arrives, so a change never blinks.
  useEffect(() => {
    const el = section.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        for (const feeling of FEELINGS) new Image().src = feelingProduct(feeling).image;
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const choose = (id: FeelingId) => {
    if (id === selected) return;
    setSelected(id);
    setPhase("out");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setShown(id);
      setPhase("in");
    }, 320);
  };

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = FEELINGS.findIndex((f) => f.id === selected);
    const next = FEELINGS[(index + step + FEELINGS.length) % FEELINGS.length];
    if (!next) return;
    choose(next.id);
    document.getElementById(`gh-feel-${next.id}`)?.focus();
  };

  const feeling = FEELINGS.find((f) => f.id === shown) ?? FEELINGS[0];
  if (!feeling) return null;
  const product = feelingProduct(feeling);

  return (
    <section
      ref={section}
      id={CHAPTERS[1].id}
      data-chapter="2"
      data-par
      className="gh-ch gh-two"
      aria-labelledby="gh-two-title"
    >
      <div className="gh-wrap">
        <header className="gh-two-head">
          <ChapterLabel index={1} />
          <h2 id="gh-two-title" className="gh-title" data-reveal="lines">
            <span className="gh-line">
              <span>FIND YOUR</span>
            </span>{" "}
            <span className="gh-line gh-indent" style={vars({ "--i": 1.5 })}>
              <span>
                <em>feeling</em>
              </span>
            </span>
          </h2>
          <p className="gh-lede" data-reveal="rise" style={vars({ "--d": "500ms" })}>
            Mỗi món quà bắt đầu từ một điều muốn nói. Hãy chọn cảm xúc của bạn, khu vườn sẽ trả lời bằng
            một đoá hoa.
          </p>
        </header>

        <div className="gh-two-grid">
          <div
            className="gh-feels"
            role="tablist"
            aria-label="Chọn cảm xúc"
            aria-orientation="vertical"
            onKeyDown={onKey}
            data-reveal="rise"
          >
            {FEELINGS.map((f, i) => (
              <button
                key={f.id}
                id={`gh-feel-${f.id}`}
                type="button"
                role="tab"
                aria-selected={selected === f.id}
                aria-controls="gh-feel-panel"
                tabIndex={selected === f.id ? 0 : -1}
                className="gh-feel"
                style={vars({ "--shift": SHIFTS[i] ?? 0 })}
                onClick={() => choose(f.id)}
              >
                <span className="gh-feel-no" aria-hidden="true">
                  0{i + 1}
                </span>
                <span className="gh-feel-en">{f.title}</span>
                <span className="gh-feel-vi">{f.name}</span>
              </button>
            ))}
          </div>

          <div className="gh-two-stage" data-par>
            <span className="gh-two-halo gh-par" style={vars({ "--depth": "26px" })} aria-hidden="true" />
            <figure
              className="gh-two-frame"
              data-phase={phase}
              data-fit={feeling.ratio === 1 ? "contain" : "cover"}
              data-reveal="mask"
            >
              <img
                src={product.image}
                alt={`${product.line} ${product.name}${product.packaging ? `, ${product.packaging}` : ""}`}
                loading="lazy"
                width={1050}
                height={Math.round(1050 / feeling.ratio)}
              />
            </figure>
          </div>

          <div
            id="gh-feel-panel"
            role="tabpanel"
            aria-labelledby={`gh-feel-${selected}`}
            aria-live="polite"
            className="gh-two-info"
            data-phase={phase}
          >
            <p className="gh-two-feeling">{feeling.name}</p>
            <p className="gh-two-message">{feeling.message}</p>
            <div className="gh-two-product">
              <p className="gh-two-line">{product.line}</p>
              <h3>{product.name}</h3>
              <p className="gh-two-meta">
                {product.packaging ? `${product.packaging} · ` : ""}
                {formatVND(product.price)}
              </p>
            </div>
            <Link to="/collection" className="gh-btn">
              EXPLORE COLLECTION <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
