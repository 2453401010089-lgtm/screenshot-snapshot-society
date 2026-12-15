import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import water from "@/assets/collection/sig/water.webp";
import leaf2 from "@/assets/story/leaf-02.webp";
import leaf3 from "@/assets/story/leaf-03.webp";
import leaf5 from "@/assets/story/leaf-05.webp";
import petal0 from "@/assets/story/petal-0.webp";
import petal1 from "@/assets/story/petal-1.webp";
import petal2 from "@/assets/story/petal-2.webp";
import type { Artwork } from "@/lib/floral-archive";

const byKey = (g: Record<string, string>) =>
  Object.entries(g)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);
const glob = (g: Record<string, unknown>) => byKey(g as Record<string, string>);
const BAGS = glob(
  import.meta.glob("@/assets/collection/sig/bag*.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
const ROUNDS = glob(
  import.meta.glob("@/assets/collection/sig/round*.webp", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
const RECTS = glob(
  import.meta.glob("@/assets/collection/sig/rect*.webp", {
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
const span = (v: number, a: number, b: number) => smooth((v - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// the picture of the lake: where its horizon sits, and how wide it is
const BG_W = 1672;
const BG_H = 941;
const HORIZON = 0.6057;
// how far apart the bags stand on the water (in bag heights), and how far the first one is when we arrive
const GAP = 1.25;
const START = -2.6;
const INTRO = 0.1;
const BASE = 600; // the height every bag is drawn at before it is scaled to its place

// floating leaves lie on the water, petals hang in the air in front of the lens
const LEAVES = Array.from({ length: 20 }, (_, i) => ({
  z: -2.6 + i * 0.78 + ((i * 7) % 5) * 0.09,
  x: (i % 2 ? 1 : -1) * (0.55 + ((i * 37) % 23) / 10),
  size: 0.2 + ((i * 13) % 7) / 40,
  rot: (i * 71) % 360,
  src: [leaf2, leaf3, leaf5][i % 3] as string,
  ph: i * 1.7,
}));
const PETALS = Array.from({ length: 11 }, (_, i) => ({
  z: -1.5 + i * 0.95 + ((i * 5) % 3) * 0.15,
  x: (i % 2 ? -1 : 1) * (0.25 + ((i * 29) % 17) / 11),
  h: 0.15 + ((i * 17) % 10) / 9,
  size: 0.05 + ((i * 11) % 6) / 70,
  rot: (i * 53) % 360,
  src: [petal0, petal1, petal2][i % 3] as string,
  ph: i * 2.3,
}));

type Look = { lead: Artwork; support: Artwork[] };

/**
 * SIGNATURE BLOOM as one long camera move over a still lake. Five bags stand on the water one behind
 * the other, zig-zagging left and right; scrolling dollies the camera forward past them. The bag in
 * front gets its name in the sky; touching it ripples the water, clicking it brings the camera in
 * close and slides out a glass card with the message and the two boxes of the same Look.
 */
type Set = { bag: Artwork; round: Artwork; rect: Artwork };

// the bag is the star of each Look, whatever order the data lists its three pieces in
const arrange = (l: Look): Set => {
  const all = [l.lead, ...l.support];
  const pick = (re: RegExp, fb: number) => all.find((a) => re.test(a.detail ?? "")) ?? all[fb]!;
  return { bag: pick(/túi/i, 0), round: pick(/tròn/i, 1), rect: pick(/chữ nhật/i, 2) };
};

export function WaterCampaign({
  looks: raw,
  onOpen,
}: {
  looks: Look[];
  onOpen: (art: Artwork) => void;
}) {
  const looks = useMemo(() => raw.map(arrange), [raw]);
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const openRef = useRef<number | null>(null);
  const openAt = useRef(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  const n = looks.length;

  useEffect(() => {
    openRef.current = open;
    if (open !== null) {
      setShown(open);
      openAt.current = window.scrollY;
      const id = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 350);
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
      const onScroll = () => Math.abs(window.scrollY - openAt.current) > 90 && setOpen(null);
      window.addEventListener("keydown", onKey);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.clearTimeout(id);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("scroll", onScroll);
      };
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = root?.querySelector<HTMLElement>(".wt-stage");
    if (!root || !stage) return;
    const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel);
    const $$ = <T extends HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bg = $("[data-w=bg]");
    const sun = $("[data-w=sun]");
    const glints = $("[data-w=glints]");
    const title = $("[data-w=title]");
    const bags = $$("[data-bag]");
    const bodies = bags.map((b) => b.querySelector<HTMLElement>(".wt-body")!);
    const refls = bags.map((b) => b.querySelector<HTMLElement>(".wt-refl")!);
    const hazes = bags.map((b) => b.querySelector<HTMLElement>(".wt-haze")!);
    const hits = bags.map((b) => b.querySelector<HTMLElement>(".wt-hit")!);
    const copies = $$("[data-copy]");
    const dots = $$("[data-dot]");
    const prog = $("[data-w=prog]");
    const leaves = $$("[data-leaf]");
    const petals = $$("[data-petal]");

    let W = 1;
    let H = 1;
    let hy = 0;
    let k = 1;
    let hc = 0.45;
    let sx = 0;
    let portrait = false;

    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      portrait = W < H * 0.95;
      const bgH = Math.max(H, (W * BG_H) / BG_W);
      const bgW = (bgH * BG_W) / BG_H;
      const left = (W - bgW) / 2;
      const top = (H - bgH) / 2;
      hy = top + HORIZON * bgH;
      k = portrait ? Math.min(0.5 * H, 0.84 * W) : Math.min(0.56 * H, 0.46 * W);
      const baseAtFocus = (portrait ? 0.84 : 0.86) * H;
      hc = (baseAtFocus - hy) / k;
      sx = portrait ? 0.1 * W : 0.17 * W;
      if (bg) {
        bg.style.width = `${bgW}px`;
        bg.style.height = `${bgH}px`;
        bg.style.left = `${left}px`;
        bg.style.top = `${top}px`;
        bg.style.transformOrigin = `${W / 2 - left}px ${hy - top}px`;
      }
      if (sun) {
        sun.style.left = `${left + bgW * 0.96}px`;
        sun.style.top = `${hy}px`;
        sun.style.width = `${Math.max(W, H) * 0.9}px`;
      }
      if (glints) glints.style.top = `${hy}px`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    // the camera, as a position along the line of bags: -2.6 is the opening shot, 0 is the first bag
    // in front of us, 4 the last. It lingers on each bag, then glides to the next one.
    const camS = (q: number) => {
      if (q < INTRO) return START * (1 - smooth(q / INTRO));
      const r = clamp((q - INTRO) / (1 - INTRO)) * n;
      const i = Math.min(n - 1, Math.floor(r));
      const p = r - i;
      const creep = 0.06 * clamp(p / 0.5);
      return i + creep + (i < n - 1 ? (1 - 0.06) * smooth((p - 0.5) / 0.5) : 0);
    };

    const quant = (v: number) => Math.round(v * 2.5) / 2.5;
    const blurOf = new Array(bags.length).fill(-1) as number[];
    const pBlur = new Array(petals.length).fill(-1) as number[];

    let cur = 0;
    let target = 0;
    let o = 0;
    let lastOpen: number | null = null;
    let visible = true;
    let raf = 0;
    let last = performance.now();

    const readScroll = () => {
      const r = root.getBoundingClientRect();
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      return clamp((stick - r.top) / Math.max(1, r.height - stage.offsetHeight));
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min(64, now - last);
      last = now;
      const t = reduce ? 0 : now / 1000;
      target = readScroll();
      cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt / 95));
      const op = openRef.current;
      o += ((op !== null ? 1 : 0) - o) * (reduce ? 1 : 1 - Math.exp(-dt / 210));
      if (Math.abs(o - (op !== null ? 1 : 0)) < 0.001) o = op !== null ? 1 : 0;
      if (op !== null) lastOpen = op;
      else if (o === 0) lastOpen = null;

      const s = camS(cur);
      const sway = Math.sin(t * 0.32) * W * 0.004;

      if (bg)
        bg.style.transform = `scale(${1 + 0.06 * clamp((s - START) / (n - 1 - START))}) translate3d(${-s * 0.25}%,0,0)`;
      if (title) {
        const a = 1 - span(cur, 0.015, INTRO * 0.95);
        title.style.opacity = String(a);
        title.style.transform = `translate3d(0,${-(1 - a) * 5}cqh,0) scale(${1 + (1 - a) * 0.05})`;
        title.style.filter = a < 0.98 ? `blur(${(1 - a) * 8}px)` : "";
        title.style.visibility = a < 0.01 ? "hidden" : "visible";
      }
      if (prog) prog.style.opacity = String(span(cur, INTRO * 0.7, INTRO) * (1 - o));

      let active = 0;
      for (let i = 0; i < bags.length; i++) {
        const d = 1 + (i - s) * GAP;
        const side = i % 2 === 0 ? -1 : 1;
        const el = bags[i]!;
        let sc = k / d;
        let x = W / 2 + ((side * sx) / k) * sc + sway;
        let y = hy + hc * sc;
        let alpha = (1 - span(d, 4.8, 7)) * span(d, 0.4, 0.85);
        const isOpen = lastOpen === i;
        if (isOpen) {
          const scOpen = portrait ? Math.min(k, 0.33 * H) : Math.min(k * 1.2, 0.7 * H);
          x = lerp(x, portrait ? W / 2 : W * 0.31, o);
          y = lerp(y, portrait ? 0.4 * H : 0.9 * H, o);
          sc = lerp(sc, scOpen, o);
          alpha = lerp(alpha, 1, o);
        } else {
          alpha *= 1 - 0.94 * o;
        }
        const bob = reduce ? 0 : Math.sin(t * 1.15 + i * 1.9) * 2.4;
        const rot = reduce ? 0 : Math.sin(t * 0.7 + i * 2.6) * 0.45;
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(sc / BASE).toFixed(4)})`;
        el.style.opacity = alpha.toFixed(3);
        el.style.visibility = alpha < 0.01 ? "hidden" : "visible";
        el.style.zIndex = String(isOpen && o > 0.02 ? 2050 : Math.round(1200 - d * 100));
        bodies[i]!.style.transform =
          `translate3d(-50%,${bob.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg)`;
        hazes[i]!.style.opacity = (0.4 * span(d, 1.5, 6.5)).toFixed(3);
        const b = quant(Math.min(2, Math.abs(1 / d - 1) * 2));
        if (b !== blurOf[i]) {
          blurOf[i] = b;
          const f = b > 0.05 ? `blur(${b}px)` : "";
          bodies[i]!.style.filter = f;
        }
        const focus = 1 - smooth(Math.abs(s - i) / 0.3);
        const live = focus > 0.6 && op === null && alpha > 0.5;
        hits[i]!.style.pointerEvents = live ? "auto" : "none";
        hits[i]!.tabIndex = live ? 0 : -1;
        const c = copies[i];
        if (c) {
          const f = focus * (1 - o);
          c.style.opacity = f.toFixed(3);
          c.style.transform = `translate3d(0,${((1 - f) * 3).toFixed(2)}cqh,0)`;
          c.style.filter = f < 0.98 ? `blur(${((1 - f) * 7).toFixed(1)}px)` : "";
          c.style.visibility = f < 0.01 ? "hidden" : "visible";
          const cta = c.querySelector<HTMLElement>(".wt-cta");
          if (cta) cta.style.pointerEvents = f > 0.7 && op === null ? "auto" : "none";
        }
        if (focus > 0.5) active = i;
      }
      dots.forEach((dot, i) => dot.classList.toggle("is-on", i === active));

      leaves.forEach((el, i) => {
        const lf = LEAVES[i]!;
        const d = lf.z - s * GAP;
        const sc = k / d;
        const alpha = (1 - span(d, 4.4, 7)) * span(d, 0.3, 0.7) * (1 - 0.55 * o);
        el.style.visibility = alpha < 0.01 ? "hidden" : "visible";
        if (alpha < 0.01) return;
        const x = W / 2 + (lf.x + Math.sin(t * 0.21 + lf.ph) * 0.05) * sc + sway;
        const y = hy + hc * sc;
        const px = (lf.size * sc) / 100;
        el.style.opacity = alpha.toFixed(3);
        el.style.zIndex = String(Math.round(1200 - d * 100) - 1);
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${px.toFixed(3)},${(px * 0.34).toFixed(3)}) rotate(${(lf.rot + Math.sin(t * 0.3 + lf.ph) * 14).toFixed(1)}deg)`;
      });

      petals.forEach((el, i) => {
        const pt = PETALS[i]!;
        const d = pt.z - s * GAP;
        const sc = k / d;
        const alpha = (1 - span(d, 3.4, 5.4)) * span(d, 0.22, 0.5) * 0.9 * (1 - 0.7 * o);
        el.style.visibility = alpha < 0.01 ? "hidden" : "visible";
        if (alpha < 0.01) return;
        const h = pt.h + Math.sin(t * 0.55 + pt.ph) * 0.07;
        const x = W / 2 + (pt.x + Math.sin(t * 0.4 + pt.ph) * 0.06) * sc + sway;
        const y = hy + (hc - h) * sc;
        const px = (pt.size * sc) / 62;
        const b = quant(Math.min(9, Math.abs(1 / d - 1) * 13));
        if (b !== pBlur[i]) {
          pBlur[i] = b;
          el.style.filter = b > 0.1 ? `blur(${b}px)` : "";
        }
        el.style.opacity = alpha.toFixed(3);
        el.style.zIndex = String(Math.round(1200 - d * 100) + 1);
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(pt.rot + t * 16 + pt.ph * 20).toFixed(1)}deg) scale(${px.toFixed(3)})`;
      });
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = !!e?.isIntersecting;
        last = performance.now();
      },
      { rootMargin: "30% 0px" },
    );
    io.observe(root);
    cur = target = readScroll();
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [n]);

  const look = looks[shown] ?? looks[0];
  const pair = look ? [look.round, look.rect] : [];
  const pairImg = (a: Artwork) => (a === look?.round ? ROUNDS : RECTS)[shown];

  return (
    <div className="wt" ref={rootRef} data-open={open !== null ? "1" : "0"}>
      <span id="signature-bloom" className="wt-anchor" />
      <div className="wt-stage" aria-labelledby="signature-bloom-title">
        <div className="wt-bg" data-w="bg" aria-hidden="true">
          <img src={water} alt="" decoding="async" />
        </div>
        <div className="wt-sun" data-w="sun" aria-hidden="true" />
        <div className="wt-glints" data-w="glints" aria-hidden="true">
          <i />
          <i />
        </div>

        <div className="wt-title" data-w="title">
          <p className="wt-kicker">ROOM 03</p>
          <h2 id="signature-bloom-title">
            <span>SIGNATURE</span> <span>BLOOM</span>
          </h2>
          <p className="wt-kicker">THE FLORAL CAMPAIGN</p>
          <p className="wt-cue" aria-hidden="true">
            <span>Cuộn để bước vào</span>
            <i />
          </p>
        </div>

        {LEAVES.map((lf, i) => (
          <img key={`l${i}`} className="wt-leaf" data-leaf src={lf.src} alt="" aria-hidden="true" />
        ))}

        {looks.map((lk, i) => (
          <div className="wt-b" data-bag key={lk.bag.id}>
            <div className="wt-refl" aria-hidden="true">
              <img src={BAGS[i]} alt="" decoding="async" />
            </div>
            <div className="wt-ripple" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className="wt-body">
              <span className="wt-shadow" aria-hidden="true" />
              <div className="wt-lift">
                <span className="wt-halo" aria-hidden="true" />
                <img
                  className="wt-img"
                  src={BAGS[i]}
                  alt={`${lk.bag.name} — ${lk.bag.detail ?? ""}`}
                  decoding="async"
                />
                <span
                  className="wt-sheen"
                  aria-hidden="true"
                  style={{ "--m": `url(${BAGS[i]})` } as CSSProperties}
                />
                <span
                  className="wt-haze"
                  aria-hidden="true"
                  style={{ "--m": `url(${BAGS[i]})` } as CSSProperties}
                />
                <button
                  type="button"
                  className="wt-hit"
                  aria-label={`Xem ${lk.bag.name}`}
                  onClick={() => setOpen(i)}
                />
              </div>
            </div>
          </div>
        ))}

        {PETALS.map((pt, i) => (
          <img
            key={`p${i}`}
            className="wt-petal"
            data-petal
            src={pt.src}
            alt=""
            aria-hidden="true"
          />
        ))}

        {looks.map((lk, i) => (
          <div
            className="wt-copy"
            data-copy
            data-side={i % 2 === 0 ? "r" : "l"}
            key={`c${lk.bag.id}`}
          >
            <p className="wt-no">
              LOOK {String(i + 1).padStart(2, "0")} <span aria-hidden="true">/</span>{" "}
              {String(n).padStart(2, "0")}
            </p>
            <h3 className="wt-name">{lk.bag.name}</h3>
            <p className="wt-line">{lk.bag.message}</p>
            <button type="button" className="wt-cta" tabIndex={-1} onClick={() => setOpen(i)}>
              Khám phá <span aria-hidden="true">→</span>
            </button>
          </div>
        ))}

        <div className="wt-prog" data-w="prog" aria-hidden="true">
          {looks.map((lk, i) => (
            <i key={lk.bag.id} data-dot />
          ))}
        </div>

        <div className="wt-veil" onClick={() => setOpen(null)} aria-hidden="true" />
        <aside
          className="wt-panel"
          role="dialog"
          aria-label={look?.bag.name}
          aria-hidden={open === null}
          inert={open === null}
        >
          <button
            ref={closeRef}
            type="button"
            className="wt-x"
            aria-label="Đóng"
            onClick={() => setOpen(null)}
          >
            ×
          </button>
          {look && (
            <>
              <p className="wt-no">
                LOOK {String(shown + 1).padStart(2, "0")} <span aria-hidden="true">/</span>{" "}
                {String(n).padStart(2, "0")}
              </p>
              <h3 className="wt-pname">{look.bag.name}</h3>
              <p className="wt-pdetail">{look.bag.detail}</p>
              <p className="wt-msg">{look.bag.message}</p>
              <span className="wt-rule" aria-hidden="true" />
              <p className="wt-sub">Cùng Look này</p>
              <ul className="wt-set">
                {pair.map((a) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => onOpen(a)}>
                      <img src={pairImg(a)} alt="" decoding="async" />
                      <b>{a.name}</b>
                      <i>{a.detail}</i>
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className="wt-go" onClick={() => onOpen(look.bag)}>
                Xem chi tiết &amp; đặt hàng <span aria-hidden="true">→</span>
              </button>
            </>
          )}
        </aside>
        <div className="wt-vignette" aria-hidden="true" />
      </div>
    </div>
  );
}
