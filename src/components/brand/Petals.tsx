import { cn } from "@/lib/utils";

const TONES = ["text-dusty", "text-pistachio", "text-burgundy", "text-ivory", "text-dusty-soft"];

// Deterministic pseudo-random so server and client render the same petals.
function rand(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function PetalShape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 52" className={className} aria-hidden="true">
      <path
        d="M20 1C30 10 39 22 37 35c-2 10-9 16-17 16S5 45 3 35C1 22 10 10 20 1Z"
        fill="currentColor"
        opacity="0.92"
      />
      <path d="M20 6c-1 14-1 28 0 42" stroke="currentColor" strokeOpacity=".25" fill="none" />
    </svg>
  );
}

export function FallingPetals({
  count = 18,
  className,
  speed = 1,
}: {
  count?: number;
  className?: string;
  speed?: number;
}) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 10 + rand(i, 1) * 22;
        const style = {
          left: `${rand(i, 2) * 100}%`,
          width: `${size}px`,
          height: `${size * 1.3}px`,
          "--petal-duration": `${(11 + rand(i, 3) * 12) / speed}s`,
          "--petal-delay": `${-rand(i, 4) * 20}s`,
          "--petal-drift": `${(rand(i, 5) - 0.3) * 30}vw`,
          "--petal-spin": `${(rand(i, 6) > 0.5 ? 1 : -1) * (280 + rand(i, 7) * 500)}deg`,
          "--petal-sway": `${20 + rand(i, 8) * 60}px`,
          "--petal-opacity": `${0.45 + rand(i, 9) * 0.5}`,
          filter: size < 16 ? "blur(1.2px)" : undefined,
        } as React.CSSProperties;
        return (
          <div key={i} className={cn("petal", TONES[i % TONES.length])} style={style}>
            <PetalShape className="h-full w-full" />
          </div>
        );
      })}
    </div>
  );
}

export function PetalBurst({ count = 26 }: { count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const angle = rand(i, 11) * Math.PI * 2;
        const dist = 45 + rand(i, 12) * 60;
        const size = 14 + rand(i, 13) * 24;
        const style = {
          width: `${size}px`,
          height: `${size * 1.3}px`,
          "--burst-x": `${Math.cos(angle) * dist}vw`,
          "--burst-y": `${Math.sin(angle) * dist}vh`,
          "--petal-spin": `${(rand(i, 14) - 0.5) * 900}deg`,
          "--petal-delay": `${rand(i, 15) * 0.5}s`,
        } as React.CSSProperties;
        return (
          <div key={i} className={cn("petal-burst", TONES[i % TONES.length])} style={style}>
            <PetalShape className="h-full w-full" />
          </div>
        );
      })}
    </div>
  );
}
