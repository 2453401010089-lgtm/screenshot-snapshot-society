import type { CSSProperties } from "react";

/** Typed helper for the CSS custom properties that drive reveal order and parallax depth. */
export function vars(values: Record<string, string | number>): CSSProperties {
  return values as CSSProperties;
}

export const CHAPTERS = [
  { no: "01", id: "the-garden-opens", name: "THE GARDEN OPENS", tone: "light" },
  { no: "02", id: "find-your-feeling", name: "FIND YOUR FEELING", tone: "dark" },
  { no: "03", id: "a-letter-in-bloom", name: "A LETTER IN BLOOM", tone: "dark" },
  { no: "04", id: "the-art-of-giving", name: "THE ART OF GIVING", tone: "light" },
  { no: "05", id: "letters-from-the-garden", name: "LETTERS FROM THE GARDEN", tone: "light" },
  { no: "06", id: "keep-blooming", name: "KEEP BLOOMING", tone: "dark" },
] as const;

export function ChapterLabel({ index }: { index: 0 | 1 | 2 | 3 | 4 | 5 }) {
  const chapter = CHAPTERS[index];
  return (
    <p className="gh-label" data-reveal="rise">
      <span>
        {index === 0 || index === 1 || index === 2 || index === 3 ? "\n" : <>CHAPTER {chapter.no} <span aria-hidden="true">·</span> {chapter.name}</>}
      </span>
    </p>
  );
}

// Deterministic deckled paper edge, so server and client render the same path.
const TORN_PATH = (() => {
  let d = "M0 64 L0 30";
  for (let i = 0; i <= 60; i += 1) {
    const y = 30 + 13 * Math.sin(i * 1.7) + 9 * Math.sin(i * 0.61 + 1) + 5 * Math.sin(i * 3.9);
    d += ` L${i * 24} ${y.toFixed(1)}`;
  }
  return `${d} L1440 64 Z`;
})();

export function TornEdge({ edge }: { edge: "top" | "bottom" }) {
  return (
    <svg
      className="gh-torn"
      data-edge={edge}
      viewBox="0 0 1440 64"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={TORN_PATH} fill="currentColor" />
    </svg>
  );
}

export function FlowerMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M24 23C18 17 17 9 24 3c7 6 6 14 0 20Z"
          fill="currentColor"
          opacity="0.92"
          transform={`rotate(${angle} 24 24)`}
        />
      ))}
      <circle cx="24" cy="24" r="3.4" fill="var(--gh-gold)" />
    </svg>
  );
}

const PETAL_SETS = {
  dusk: [
    { x: 9, y: 24, size: 20, dur: 19, rot: -24, tone: "blush" },
    { x: 31, y: 68, size: 14, dur: 15, rot: 40, tone: "wine" },
    { x: 58, y: 16, size: 17, dur: 22, rot: 12, tone: "ivory" },
    { x: 74, y: 58, size: 24, dur: 17, rot: -50, tone: "blush" },
    { x: 90, y: 34, size: 13, dur: 21, rot: 70, tone: "wine" },
  ],
  light: [
    { x: 14, y: 62, size: 18, dur: 20, rot: 30, tone: "blush" },
    { x: 46, y: 78, size: 14, dur: 16, rot: -40, tone: "wine" },
    { x: 68, y: 42, size: 20, dur: 23, rot: 15, tone: "ivory" },
    { x: 86, y: 70, size: 15, dur: 18, rot: -65, tone: "blush" },
  ],
} as const;

/** A few slow petals; they pause whenever their chapter is not the one on screen. */
export function DriftingPetals({ set }: { set: keyof typeof PETAL_SETS }) {
  return (
    <div className="gh-petals" aria-hidden="true">
      {PETAL_SETS[set].map((p, i) => (
        <span
          key={i}
          className="gh-petal"
          data-tone={p.tone}
          style={vars({
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            "--dur": `${p.dur}s`,
            "--rot": `${p.rot}deg`,
            "--dx": `${i % 2 === 0 ? 46 : -38}px`,
          })}
        >
          <svg viewBox="0 0 40 52">
            <path
              d="M20 1C30 10 39 22 37 35c-2 10-9 16-17 16S5 45 3 35C1 22 10 10 20 1Z"
              fill="currentColor"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}
