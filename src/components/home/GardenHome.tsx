import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

import wallImg from "@/assets/home/garden-ch2-wall.webp.asset.json";
import petalsImg from "@/assets/home/garden-ch4-petals.webp.asset.json";
import meadowImg from "@/assets/home/garden-ch6-meadow.webp.asset.json";

import { BloomMatcher } from "./BloomMatcher";
import { FeelingChapter } from "./FeelingChapter";
import { GivingChapter } from "./GivingChapter";
import { HeroBloom } from "./HeroBloom";
import { LetterChapter } from "./LetterChapter";
import { LettersChapter } from "./LettersChapter";
import { TypedNotes } from "./TypedNotes";
import { ChapterLabel, CHAPTERS, DriftingPetals, FlowerMark, vars } from "./shared";

/** The three cinematic backdrops; chapters 03 and 05 are paper and wood that slide over them. */
const STAGES = [
  { stage: 1, src: wallImg.url },
  { stage: 4, src: petalsImg.url },
  { stage: 6, src: meadowImg.url },
] as const;

interface ScrollState {
  active: number;
  stage: number;
  finished: boolean;
}

/** One passive scroll listener: active chapter, backdrop, and the --p/--t variables CSS animates. */
function useGardenScroll(root: RefObject<HTMLDivElement | null>, enabled: boolean): ScrollState {
  const [state, setState] = useState<ScrollState>({ active: 1, stage: 1, finished: false });

  useEffect(() => {
    const el = root.current;
    if (!el || !enabled) return;
    const chapters = Array.from(el.querySelectorAll<HTMLElement>("[data-chapter]"));
    const movers = Array.from(el.querySelectorAll<HTMLElement>("[data-par]"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const tops: number[] = [];
      let active = 1;
      let lastBottom = 0;
      chapters.forEach((chapter, i) => {
        const rect = chapter.getBoundingClientRect();
        tops[i] = rect.top;
        lastBottom = rect.bottom;
        if (rect.top <= vh * 0.5) active = i + 1;
        if (!still) chapter.style.setProperty("--t", Math.max(0, -rect.top / vh).toFixed(3));
      });
      const stage =
        (tops[4] ?? 1) <= 0 ? 6 : (tops[2] ?? 1) <= 0 ? 4 : 1; // chapters 01 and 02 share one wall, so nothing cross-fades
      const finished = lastBottom < vh * 0.35;

      if (!still) {
        for (const mover of movers) {
          const rect = mover.getBoundingClientRect();
          if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) continue;
          const p = (vh / 2 - (rect.top + rect.height / 2)) / (vh / 2 + rect.height / 2);
          mover.style.setProperty("--p", Math.max(-1.2, Math.min(1.2, p)).toFixed(3));
        }
      }
      setState((old) =>
        old.active === active && old.stage === stage && old.finished === finished
          ? old
          : { active, stage, finished },
      );
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [root, enabled]);

  return state;
}

/** Marks [data-reveal] elements once they scroll into view; CSS decides how each one arrives. */
function useReveals(root: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || !enabled) return;
    const targets = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (typeof IntersectionObserver === "undefined") {
      targets.forEach((t) => t.setAttribute("data-in", "true"));
      return;
    }
    // A fully clipped element never intersects, so masked and written reveals watch their parent.
    const watched = new Map<Element, HTMLElement[]>();
    for (const t of targets) {
      const kind = t.dataset["reveal"];
      const anchor = (kind === "mask" || kind === "write" ? t.parentElement : null) ?? t;
      watched.set(anchor, [...(watched.get(anchor) ?? []), t]);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const t of watched.get(entry.target) ?? []) t.setAttribute("data-in", "true");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    // The opening chapter is already on screen: it arrives as soon as the intro closes.
    const frame = window.requestAnimationFrame(() => {
      for (const t of targets) if (t.closest('[data-chapter="1"]')) t.setAttribute("data-in", "true");
    });
    for (const anchor of watched.keys()) io.observe(anchor);
    return () => {
      window.cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [root, enabled]);
}

export function GardenHome({ entered }: { entered: boolean }) {
  const root = useRef<HTMLDivElement | null>(null);
  const [questionReady, setQuestionReady] = useState(false);
  useEffect(() => {
    if (!entered) setQuestionReady(false);
    else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setQuestionReady(true);
  }, [entered]);
  const { active, stage, finished } = useGardenScroll(root, entered);
  useReveals(root, entered);

  // Backdrops load only for the current space and the one that follows it.
  const [loaded, setLoaded] = useState<number[]>([1]);
  useEffect(() => {
    if (!entered) return;
    const index = STAGES.findIndex((s) => s.stage === stage);
    const wanted = [stage, STAGES[index + 1]?.stage].filter((n): n is 1 | 4 | 6 => Boolean(n));
    setLoaded((old) => (wanted.every((n) => old.includes(n)) ? old : [...new Set([...old, ...wanted])]));
  }, [stage, entered]);

  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ block: "start" });
  const tone = CHAPTERS[active - 1]?.tone ?? "light";

  return (
    <div ref={root} className="gh" data-stage={stage}>
      <div className="gh-stage" aria-hidden="true">
        {STAGES.map((layer) => (
          <div key={layer.stage} className="gh-stage-layer" data-layer={layer.stage} data-on={stage === layer.stage}>
            {loaded.includes(layer.stage) && (
              <img
                src={layer.src}
                alt=""
                width={1920}
                height={1088}
                {...(layer.stage === 1 ? { fetchPriority: "high" as const } : {})}
              />
            )}
          </div>
        ))}
      </div>

      {/* 01 — THE GARDEN OPENS */}
      <section
        id={CHAPTERS[0].id}
        data-chapter="1"
        data-par
        data-active={active === 1}
        className="gh-ch gh-one"
        aria-labelledby="gh-one-title"
      >
        <div className="gh-one-inner">
          <HeroBloom entered={entered} />
          <div className="gh-wrap gh-one-grid">
            <div className="gh-one-head">
              <ChapterLabel index={0} />
              <h1 id="gh-one-title" className="gh-one-title" data-reveal="lines">
                <span className="gh-line">
                  <span>Có điều gì</span>
                </span>{" "}
                <span className="gh-line gh-one-ask" style={vars({ "--i": 1 })}>
                  <span>
                    <span
                      className="gh-write"
                      onAnimationEnd={(event) => {
                        if (event.target === event.currentTarget && event.animationName === "gh-write")
                          setQuestionReady(true);
                      }}
                    >chưa kịp nói?</span>
                  </span>
                </span>
              </h1>
              <svg className="gh-one-stroke" viewBox="0 0 320 24" aria-hidden="true">
                <path d="M4 15 C 70 4, 130 22, 196 12 S 286 8, 316 11" pathLength="1" />
              </svg>
              <TypedNotes entered={entered && questionReady} />
              <p className="gh-one-slogan" data-reveal="rise" style={vars({ "--d": "1600ms" })}>
                {"\n"}
              </p>
            </div>
            <div className="gh-one-foot">
              <button
                type="button"
                className="gh-scroll"
                data-reveal="rise"
                style={vars({ "--d": "1700ms" })}
                onClick={() => goTo(CHAPTERS[1].id)}
              >
                <span className="gh-scroll-line" aria-hidden="true" />
                {"\n"}
                <ArrowDown aria-hidden="true" />
              </button>
              <p className="gh-one-hello" data-reveal="rise" style={vars({ "--d": "1350ms" })}>
                {"\n"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <FeelingChapter />
      <LetterChapter />
      <GivingChapter />
      <LettersChapter />

      {/* 06 — KEEP BLOOMING */}
      <section
        id={CHAPTERS[5].id}
        data-chapter="6"
        data-par
        data-active={active === 6}
        className="gh-ch gh-six"
        aria-labelledby="gh-six-title"
      >
        <DriftingPetals set="light" />
        <div className="gh-wrap gh-six-body">
          <ChapterLabel index={5} />
          <h2 id="gh-six-title" className="gh-six-title" data-reveal="lines">
            <span className="gh-line">
              <span>LET YOUR</span>
            </span>{" "}
            <span className="gh-line gh-six-feelings" style={vars({ "--i": 1.6 })}>
              <span>
                <em>feelings</em>
              </span>
            </span>{" "}
            <span className="gh-line gh-six-bloom" style={vars({ "--i": 3 })}>
              <span>BLOOM</span>
            </span>
          </h2>
          <div className="gh-six-end">
            <p data-reveal="rise" style={vars({ "--d": "900ms" })}>
              Hành trình trong khu vườn khép lại ở đây, nhưng điều bạn muốn nói thì vẫn đang chờ được gửi
              đi.
            </p>
            <div className="gh-six-actions" data-reveal="rise" style={vars({ "--d": "1250ms" })}>
              <Link to="/collection" className="gh-btn">
                EXPLORE COLLECTION <ArrowRight aria-hidden="true" />
              </Link>
              <Link to="/shop" search={{ line: undefined }} className="gh-btn gh-btn-line">
                SHOP NOW
              </Link>
            </div>
          </div>
        </div>
      </section>

      <nav className="gh-progress" aria-label="Chapters" data-tone={tone} data-hidden={finished || !entered}>
        {CHAPTERS.map((chapter, i) => (
          <button
            key={chapter.id}
            type="button"
            aria-current={active === i + 1 ? "step" : undefined}
            aria-label={`CHAPTER ${chapter.no} — ${chapter.name}`}
            onClick={() => goTo(chapter.id)}
          >
            <span className="gh-progress-name" aria-hidden="true">
              {chapter.name}
            </span>
            <span className="gh-progress-no" aria-hidden="true">
              {chapter.no}
            </span>
            <span className="gh-progress-mark" aria-hidden="true">
              <FlowerMark />
            </span>
          </button>
        ))}
      </nav>

      {entered && <BloomMatcher />}
    </div>
  );
}
