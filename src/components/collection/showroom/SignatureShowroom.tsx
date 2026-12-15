import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import petal from "@/assets/story/petal-1.webp";
import hdr from "@/assets/collection/showroom/studio.hdr?url";
import { SIGNATURE_SETS, type Artwork } from "@/lib/floral-archive";
import { useOrder } from "@/lib/order-store";

import type { ProductSpec, Showroom } from "./scene";

const urls = (g: Record<string, unknown>) =>
  Object.entries(g)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v as string);
const DECOR: Record<string, string> = Object.fromEntries(
  Object.entries(
    import.meta.glob("@/assets/collection/showroom/decor/*.webp", {
      eager: true,
      query: "?url",
      import: "default",
    }),
  ).map(([k, v]) => [k.split("/").pop()!.replace(".webp", ""), v as string]),
);
const BAGS = urls(
  import.meta.glob("@/assets/collection/showroom/bag*.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
const ROUNDS = urls(
  import.meta.glob("@/assets/collection/showroom/round*.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
const RECTS = urls(
  import.meta.glob("@/assets/collection/showroom/rect*.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

const KINDS = ["bag", "round", "rect"] as const;
const IMGS = [BAGS, ROUNDS, RECTS];
const N = SIGNATURE_SETS.length;
const SPECS: ProductSpec[] = SIGNATURE_SETS.flatMap((_, j) =>
  KINDS.map((kind, k) => ({ kind, img: IMGS[k]![j]!, set: j })),
);
const ARTS: Artwork[] = SIGNATURE_SETS.flatMap((s) => [s.lead, ...s.support]);

const webgl = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

/** The tour is the scroll: where the stage stands in its tall track, 0 → 1. */
const chipQ = (j: number) => ((j + 1 + 0.25) / (N + 1)) * 0.94;

/**
 * SIGNATURE BLOOM as a walk through a 3D showroom. The camera follows a curved hall past five
 * displays as the page scrolls; hovering lights a piece, clicking flies in and opens a glass card.
 */
export function SignatureShowroom({ fallback }: { fallback: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Showroom | null>(null);
  const [mode, setMode] = useState<"pending" | "3d" | "fallback">("pending");
  const [ready, setReady] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [auto, setAuto] = useState(false);
  const focusRef = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { updateSelection } = useOrder();

  const sets = useMemo(() => SIGNATURE_SETS, []);

  useEffect(() => {
    if (!webgl()) setMode("fallback");
    else setMode("3d");
  }, []);

  useEffect(() => {
    focusRef.current = focus;
    engine.current?.setFocus(focus);
    if (focus === null) return;
    setShown(focus);
    setAuto(false);
    const id = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 450);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFocus(null);
    const start = window.scrollY;
    const onScroll = () => Math.abs(window.scrollY - start) > 120 && setFocus(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [focus]);

  // build the scene when the section comes near the screen
  useEffect(() => {
    if (mode !== "3d") return;
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!root || !stage || !canvas) return;
    let dead = false;
    let started = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const low = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;

    const $$ = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));
    const intro = root.querySelector<HTMLElement>("[data-intro]");
    const caps = $$("[data-cap]");
    const end = root.querySelector<HTMLElement>("[data-end]");
    const chips = $$("[data-chip]");
    const bar = root.querySelector<HTMLElement>("[data-bar]");

    const readScroll = () => {
      const r = root.getBoundingClientRect();
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      return clamp((stick - r.top) / Math.max(1, r.height - stage.offsetHeight));
    };

    const start = async () => {
      started = true;
      try {
        const { createShowroom } = await import("./scene");
        const sr = await createShowroom({
          canvas,
          stage,
          products: SPECS,
          hdr,
          petal,
          decor: DECOR,
          low,
          reduce,
          getScroll: readScroll,
          onHover: setHover,
          onPick: setFocus,
          onFrame: ({ s, fo }) => {
            if (intro) {
              const a = 1 - smooth(s / 0.45);
              intro.style.opacity = a.toFixed(3);
              intro.style.transform = `translate3d(0,${((1 - a) * -3).toFixed(2)}cqh,0)`;
              intro.style.visibility = a < 0.01 ? "hidden" : "visible";
            }
            caps.forEach((c, j) => {
              const w = (1 - smooth(Math.abs(s - (j + 1)) / 0.4)) * (1 - fo);
              c.style.opacity = w.toFixed(3);
              c.style.transform = `translate3d(0,${((1 - w) * 2.5).toFixed(2)}cqh,0)`;
              c.style.visibility = w < 0.01 ? "hidden" : "visible";
            });
            if (end) {
              const w = smooth((s - 5.45) / 0.5) * (1 - fo);
              end.style.opacity = w.toFixed(3);
              end.style.visibility = w < 0.01 ? "hidden" : "visible";
              end.style.pointerEvents = w > 0.6 ? "auto" : "none";
            }
            const active = Math.round(s) - 1;
            chips.forEach((c, j) => c.classList.toggle("is-on", j === active));
            if (bar) bar.style.opacity = String(smooth((s - 0.4) / 0.4) * (1 - fo));
          },
        });
        if (dead) {
          sr.dispose();
          return;
        }
        engine.current = sr;
        sr.setFocus(focusRef.current);
        setReady(true);
      } catch {
        if (!dead) setMode("fallback");
      }
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !started) {
          io.disconnect();
          void start();
        }
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(root);
    return () => {
      dead = true;
      io.disconnect();
      engine.current?.dispose();
      engine.current = null;
    };
  }, [mode]);

  // a walk that goes by itself; any touch of the page hands it back
  useEffect(() => {
    if (!auto) return;
    let raf = 0;
    let last = performance.now();
    const stop = () => setAuto(false);
    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const root = rootRef.current;
      const stage = stageRef.current;
      if (root && stage) {
        const r = root.getBoundingClientRect();
        const max = r.height - stage.offsetHeight;
        const stick = parseFloat(getComputedStyle(stage).top) || 0;
        if (stick - r.top >= max - 2) return setAuto(false);
        window.scrollBy(0, window.innerHeight * 0.2 * dt);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [auto]);

  const goStation = (j: number) => {
    setAuto(false);
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const stick = parseFloat(getComputedStyle(stage).top) || 0;
    const max = root.offsetHeight - stage.offsetHeight;
    window.scrollTo({ top: top - stick + chipQ(j) * max, behavior: "smooth" });
  };

  const takeHome = (art: Artwork | undefined) => {
    if (!art) return;
    updateSelection(art.pick);
    void navigate({ to: "/shop", search: { line: art.room } });
  };

  if (mode === "fallback") return <>{fallback}</>;

  const art = ARTS[shown];
  const setIdx = Math.floor(shown / 3);
  const hov = hover !== null ? ARTS[hover] : undefined;

  return (
    <div className="sr" ref={rootRef} data-focus={focus !== null ? "1" : "0"}>
      <span id="signature-bloom" className="sr-anchor" />
      <div
        className="sr-stage"
        ref={stageRef}
        role="region"
        aria-label="Signature Bloom — triển lãm 3D"
      >
        <canvas ref={canvasRef} className="sr-canvas" />
        <div className="sr-load" data-on={ready ? "0" : "1"} aria-hidden={ready}>
          <span>Đang mở triển lãm</span>
        </div>

        <div className="sr-intro" data-intro>
          <p className="sr-kicker">ROOM 03</p>
          <h2>
            <span>SIGNATURE</span> <span>BLOOM</span>
          </h2>
          <p className="sr-kicker">THE FLORAL CAMPAIGN</p>
          <p className="sr-cue" aria-hidden="true">
            <span>Cuộn để bước vào</span>
            <i />
          </p>
        </div>

        {sets.map((s, j) => (
          <div className="sr-cap" data-cap key={s.lead.id}>
            <p className="sr-no">
              LOOK {String(j + 1).padStart(2, "0")} <span aria-hidden="true">/</span>{" "}
              {String(N).padStart(2, "0")}
            </p>
            <h3>{s.lead.name}</h3>
            <p className="sr-line">{s.lead.message}</p>
            <p className="sr-tip">Chạm vào một sản phẩm để xem</p>
          </div>
        ))}

        <div className="sr-end" data-end>
          <p className="sr-kicker">MADE TO BLOOM</p>
          <h3>Chọn đóa hoa của riêng bạn</h3>
          <button
            type="button"
            className="sr-go"
            onClick={() => void navigate({ to: "/shop", search: { line: "signature" } })}
          >
            Order Now <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="sr-hover" data-on={hov ? "1" : "0"} aria-hidden="true">
          {hov && (
            <>
              <b>{hov.name}</b>
              <i>{hov.detail}</i>
            </>
          )}
        </div>

        <div className="sr-bar" data-bar>
          <button
            type="button"
            className="sr-play"
            aria-pressed={auto}
            onClick={() => setAuto((v) => !v)}
            aria-label={auto ? "Dừng tham quan tự động" : "Tham quan tự động"}
          >
            {auto ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            )}
            <span>{auto ? "Tạm dừng" : "Tham quan tự động"}</span>
          </button>
          <ol>
            {sets.map((s, j) => (
              <li key={s.lead.id}>
                <button
                  type="button"
                  data-chip
                  onClick={() => goStation(j)}
                  aria-label={`Đến ${s.lead.name}`}
                >
                  {String(j + 1).padStart(2, "0")}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="sr-veil" onClick={() => setFocus(null)} aria-hidden="true" />
        <aside
          className="sr-panel"
          role="dialog"
          aria-label={art?.name}
          aria-hidden={focus === null}
          inert={focus === null}
        >
          <button
            ref={closeRef}
            type="button"
            className="sr-x"
            aria-label="Đóng"
            onClick={() => setFocus(null)}
          >
            ×
          </button>
          {art && (
            <>
              <p className="sr-no">
                LOOK {String(setIdx + 1).padStart(2, "0")} <span aria-hidden="true">/</span>{" "}
                {String(N).padStart(2, "0")}
              </p>
              <h3 className="sr-pname">{art.name}</h3>
              <p className="sr-pdetail">{art.detail}</p>
              <p className="sr-msg">{art.message}</p>
              <span className="sr-rule" aria-hidden="true" />
              <p className="sr-sub">Cùng bộ này</p>
              <ul className="sr-set">
                {[0, 1, 2].map((k) => {
                  const idx = setIdx * 3 + k;
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        aria-current={idx === shown}
                        onClick={() => setFocus(idx)}
                      >
                        <img src={IMGS[k]![setIdx]} alt="" decoding="async" />
                        <b>{ARTS[idx]?.name}</b>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button type="button" className="sr-order" onClick={() => takeHome(art)}>
                Order Now <span aria-hidden="true">→</span>
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
