import { useEffect, useRef, type CSSProperties } from "react";

import bagImg from "@/assets/collection/sig/look1-bag.webp";
import rectImg from "@/assets/collection/sig/look1-rect.webp";
import roundImg from "@/assets/collection/sig/look1-round.webp";
import leaf2 from "@/assets/story/leaf-02.webp";
import leaf3 from "@/assets/story/leaf-03.webp";
import leaf5 from "@/assets/story/leaf-05.webp";
import petal0 from "@/assets/story/petal-0.webp";
import petal1 from "@/assets/story/petal-1.webp";
import petal2 from "@/assets/story/petal-2.webp";
import type { Artwork } from "@/lib/floral-archive";

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const span = (q: number, a: number, b: number) => smooth((q - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bell = (q: number, at: number, w: number) => Math.exp(-(((q - at) / w) ** 2));
const outBack = (t: number) => {
  const c1 = 1.25;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};

// the whole film is this many seconds long on the time code
const FILM_SECONDS = 42;

// things that drift past the lens in front of the products, out of focus
const FOREGROUND = [
  { src: petal0, size: 17, y: 22, a: 0.0, b: 0.22, blur: 7, spin: 260, tone: 0 },
  { src: leaf2, size: 26, y: 64, a: 0.02, b: 0.26, blur: 10, spin: -90, tone: 1 },
  { src: petal1, size: 21, y: 40, a: 0.06, b: 0.3, blur: 9, spin: 190, tone: 0 },
  { src: petal2, size: 12, y: 78, a: 0.1, b: 0.3, blur: 5, spin: -220, tone: 0 },
  { src: leaf5, size: 30, y: 30, a: 0.26, b: 0.42, blur: 12, spin: 110, tone: 1 },
  { src: petal1, size: 24, y: 58, a: 0.28, b: 0.44, blur: 8, spin: -300, tone: 0 },
  { src: petal0, size: 14, y: 18, a: 0.7, b: 0.9, blur: 6, spin: 240, tone: 0 },
  { src: leaf3, size: 22, y: 72, a: 0.74, b: 0.94, blur: 9, spin: -80, tone: 1 },
  { src: petal2, size: 15, y: 46, a: 0.8, b: 0.98, blur: 6, spin: 200, tone: 0 },
] as const;

const MOTES = Array.from({ length: 22 }, (_, i) => ({
  x: (((i * 37) % 100) / 100).toFixed(3),
  y: (((i * 53 + 11) % 100) / 100).toFixed(3),
  d: (7 + ((i * 13) % 9)).toFixed(1),
  s: (2 + ((i * 7) % 4)).toFixed(1),
}));

/**
 * LOOK 01 as a short film: the scroll is the playhead. A title card, a pull of focus onto the hanging
 * bag, a slow move past the two boxes, a close-up of the flowers, and a wide shot to finish on.
 */
export function CinemaLook({
  lead,
  round,
  rect,
  backdrop,
  onOpen,
}: {
  lead: Artwork;
  round: Artwork;
  rect: Artwork;
  backdrop: string;
  onOpen: (art: Artwork) => void;
}) {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".cn-stage");
    if (!section || !stage) return;
    const $ = (k: string) => section.querySelector<HTMLElement>(`[data-cn="${k}"]`);
    const all = (k: string) =>
      Array.from(section.querySelectorAll<HTMLElement>(`[data-cn="${k}"]`));
    const el = {
      photo: $("photo"),
      title: $("title"),
      world: $("world"),
      bag: $("bag"),
      bagObj: $("bag-obj"),
      round: $("round"),
      roundObj: $("round-obj"),
      rect: $("rect"),
      rectObj: $("rect-obj"),
      ring: $("ring"),
      beams: all("beam"),
      sheens: all("sheen"),
      fg: all("fg"),
      barT: $("bar-t"),
      barB: $("bar-b"),
      black: $("black"),
      leak: $("leak"),
      flare: $("flare"),
      sub: $("sub"),
      tags: all("tag"),
      tc: $("tc"),
      hit: all("hit"),
      motes: $("motes"),
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = () => stage.clientWidth < stage.clientHeight;

    // where the close-up looks (the middle of the rectangular box), in stage pixels
    let rx = 0;
    let ry = 0;
    let W = 1;
    let H = 1;
    const layout = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      const slot = el.rect;
      const obj = el.rectObj;
      if (slot && obj) {
        rx = slot.offsetLeft;
        ry = slot.offsetTop - obj.offsetHeight / 2;
      }
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(stage);

    let tcShown = "";
    const apply = (q: number, t: number, vel: number) => {
      const p = phone();
      // ---- scene bookkeeping
      const barIn = span(q, 0, 0.06);
      const barOut = span(q, 0.82, 0.94);
      const bar = lerp(0, 9, barIn) - lerp(0, 4.5, barOut);
      el.barT?.style.setProperty("height", `${bar.toFixed(2)}cqh`);
      el.barB?.style.setProperty("height", `${bar.toFixed(2)}cqh`);
      if (el.black) el.black.style.opacity = (1 - span(q, 0.0, 0.07)).toFixed(3);

      // ---- the camera: close-up in the middle, wide at the start and the end
      const macro = span(q, 0.56, 0.72) * (1 - span(q, 0.76, 0.9));
      const pan = span(q, 0.3, 0.6);

      // ---- the wall behind
      if (el.photo) {
        const blur = Math.round(lerp(lerp(14, 3, span(q, 0.08, 0.34)), 11, macro) * 2) / 2;
        const sc = 1.55 - 0.3 * span(q, 0, 0.55) + 0.12 * macro;
        el.photo.style.transform = `translate3d(${(-2.5 * pan).toFixed(2)}%, 0, 0) scale(${sc.toFixed(3)})`;
        el.photo.style.filter = `blur(${blur}px) saturate(1.15) brightness(${(0.9 - 0.25 * macro).toFixed(2)})`;
      }
      // ---- the name, huge, behind the products
      if (el.title) {
        const o = span(q, 0.03, 0.14) * (1 - 0.75 * macro);
        el.title.style.opacity = o.toFixed(3);
        el.title.style.transform = `translate3d(${(-6 * pan).toFixed(2)}cqw, 0, 0) scale(${(1.14 - 0.14 * span(q, 0.03, 0.34) + 0.06 * macro).toFixed(3)})`;
      }

      // ---- the products
      const land = span(q, 0.14, 0.34);
      const drop = outBack(land);
      if (el.bag)
        el.bag.style.transform = `translate3d(0, ${(-135 * (1 - drop)).toFixed(2)}cqh, 0)`;
      if (el.bagObj) {
        const settle = 1 - 0.7 * span(q, 0.34, 0.9);
        const amp = (3.4 * settle + Math.min(5, vel * 160)) * (land > 0.02 ? 1 : 0);
        el.bagObj.style.transform = `rotate(${(Math.sin(t * 1.5) * amp * (0.35 + 0.65 * land)).toFixed(3)}deg)`;
      }
      const rr = span(q, 0.34, 0.46);
      if (el.round) {
        el.round.style.transform = `translate3d(${(-30 * (1 - rr)).toFixed(2)}cqw, ${(16 * (1 - rr)).toFixed(2)}cqh, 0)`;
        el.round.style.opacity = clamp(rr * 2.2).toFixed(3);
      }
      if (el.ring) {
        const k = span(q, 0.4, 0.52);
        el.ring.style.opacity = (Math.sin(k * Math.PI) * 0.8).toFixed(3);
        el.ring.style.transform = `translate(-50%, 0) scale(${lerp(0.5, 1.9, k).toFixed(3)}, ${lerp(0.5, 1.9, k).toFixed(3)})`;
      }
      const rc = span(q, 0.44, 0.56);
      if (el.rect) {
        el.rect.style.transform = `translate3d(${(34 * (1 - rc)).toFixed(2)}cqw, 0, 0)`;
        el.rect.style.opacity = clamp(rc * 2.2).toFixed(3);
      }
      // the other two step back out of focus while the camera looks inside the box
      for (const obj of [el.bagObj, el.roundObj]) {
        if (!obj) continue;
        obj.style.filter = `brightness(${(1 - 0.55 * macro).toFixed(2)})${macro > 0.05 ? ` blur(${(3 * macro).toFixed(1)}px)` : ""}`;
      }
      // the camera pushes toward the box
      if (el.world) {
        const s = 1 + (p ? 0.7 : 0.95) * macro;
        const tx = (W * 0.5 - rx) * macro;
        const ty = (H * (p ? 0.48 : 0.5) - ry) * macro;
        el.world.style.transformOrigin = `${rx}px ${ry}px`;
        el.world.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
      }

      // ---- light: a beam finds each product in turn
      // (in the order they sit in the page: round box, rectangular box, bag)
      const beamAt = [span(q, 0.38, 0.46), span(q, 0.5, 0.58), span(q, 0.26, 0.36)];
      el.beams.forEach((b, i) => {
        const dim = i === 1 ? 1 : 1 - 0.8 * macro;
        b.style.opacity = ((beamAt[i] ?? 0) * dim).toFixed(3);
      });
      el.sheens.forEach((s, i) => {
        const at = [0.46, 0.6, 0.34][i] ?? 0.4;
        const k = clamp((q - at) / 0.1);
        s.style.opacity = k > 0 && k < 1 ? "1" : "0";
        s.style.setProperty("--sx", `${lerp(-50, 110, k).toFixed(1)}%`);
      });
      if (el.motes) el.motes.style.opacity = ((beamAt[2] ?? 0) * 0.9).toFixed(3);

      // ---- the lens: a flash when focus lands, a warm leak at the cuts, petals close to the glass
      if (el.flare) {
        const f = bell(q, 0.325, 0.016);
        el.flare.style.opacity = f.toFixed(3);
        el.flare.style.transform = `translate(-50%, -50%) scaleX(${(0.3 + f * 1.1).toFixed(3)})`;
      }
      if (el.leak) {
        el.leak.style.opacity = (0.75 * bell(q, 0.045, 0.045) + 0.4 * bell(q, 0.56, 0.035)).toFixed(
          3,
        );
      }
      el.fg.forEach((f, i) => {
        const c = FOREGROUND[i];
        if (!c) return;
        const k = clamp((q - c.a) / (c.b - c.a));
        const on = k > 0 && k < 1;
        f.style.visibility = on ? "visible" : "hidden";
        if (!on) return;
        const x = lerp(118, -28, k);
        const y = c.y + Math.sin(k * Math.PI * 1.6 + i) * 7;
        f.style.transform = `translate3d(${x.toFixed(2)}cqw, ${y.toFixed(2)}cqh, 0) rotate(${(k * c.spin).toFixed(1)}deg)`;
        f.style.opacity = (Math.sin(k * Math.PI) ** 0.6 * 0.95).toFixed(3);
      });

      // ---- film furniture: subtitle, lower thirds, time code
      const subA = span(q, 0.8, 0.85) * (1 - span(q, 0.95, 0.99));
      if (el.sub) {
        el.sub.style.opacity = subA.toFixed(3);
        el.sub.style.transform = `translate3d(0, ${((1 - subA) * 1.2).toFixed(2)}cqh, 0)`;
      }
      const tagA = span(q, 0.84, 0.9);
      el.tags.forEach((g) => {
        g.style.opacity = tagA.toFixed(3);
        g.style.transform = `translate3d(0, ${(1 - tagA).toFixed(2)}cqh, 0)`;
      });
      const live = q > 0.8 ? "auto" : "none";
      el.hit.forEach((h) => {
        if (h.style.pointerEvents !== live) h.style.pointerEvents = live;
      });
      const sec = Math.floor(q * FILM_SECONDS);
      const tc = `SCENE 01 · 00:00:${String(sec).padStart(2, "0")}`;
      if (el.tc && tc !== tcShown) {
        tcShown = tc;
        el.tc.textContent = tc;
      }
    };

    // ---- the scroll is the playhead, smoothed a little so a jumping wheel does not stutter
    let raf = 0;
    let target = 0;
    let cur = 0;
    let prev = 0;
    let first = true;
    const read = () => {
      const box = section.getBoundingClientRect();
      const h = stage.clientHeight;
      target = reduce
        ? 0.86
        : clamp((window.innerHeight - h - box.top) / Math.max(1, box.height - h));
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      read();
      const dt = Math.min(64, now - (prev || now));
      prev = now;
      const before = cur;
      cur = first || reduce ? target : cur + (target - cur) * (1 - Math.exp(-dt / 100));
      first = false;
      if (Math.abs(target - cur) < 0.0002) cur = target;
      const vel = dt > 0 ? Math.abs(cur - before) / (dt / 16.67) : 0;
      apply(cur, reduce ? 0 : now / 1000, vel);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        raf = 0;
        if (e?.isIntersecting) {
          prev = 0;
          first = true;
          raf = requestAnimationFrame(loop);
        }
      },
      { rootMargin: "50% 0px 50% 0px" },
    );
    io.observe(section);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const item = (art: Artwork, key: "bag" | "round" | "rect", src: string) => (
    <div className="cn-slot" data-cn={key} data-k={key}>
      <span className="cn-beam" data-cn="beam" aria-hidden="true" />
      {key === "round" && <span className="cn-ring" data-cn="ring" aria-hidden="true" />}
      <span className="cn-shd" aria-hidden="true" />
      <div className="cn-obj" data-cn={`${key}-obj`}>
        {key === "bag" && <span className="cn-line" aria-hidden="true" />}
        <button type="button" className="cn-hit" data-cn="hit" onClick={() => onOpen(art)}>
          <img className="cn-img" src={src} alt={`${art.name} — ${art.detail ?? ""}`} />
          <span
            className="cn-sheen"
            data-cn="sheen"
            aria-hidden="true"
            style={{ "--m": `url(${src})` } as CSSProperties}
          />
          <span className="cn-tag" data-cn="tag">
            <b>{art.name}</b>
            <i>{art.detail}</i>
          </span>
        </button>
        <img className="cn-ref" src={src} alt="" aria-hidden="true" />
      </div>
    </div>
  );

  return (
    <article ref={root} className="cn" data-look="1" data-tone="dark" aria-label={lead.name}>
      <div className="cn-stage">
        <div className="cn-wall" aria-hidden="true">
          <img className="cn-photo" data-cn="photo" src={backdrop} alt="" />
          <span className="cn-grade" />
        </div>
        <h3 className="cn-title" data-cn="title">
          <span>RUBY</span>
          <span>ROMANCE</span>
        </h3>
        <span className="cn-floor" aria-hidden="true" />
        <div className="cn-world" data-cn="world">
          {item(round, "round", roundImg)}
          {item(rect, "rect", rectImg)}
          {item(lead, "bag", bagImg)}
        </div>
        <div className="cn-motes" data-cn="motes" aria-hidden="true">
          {MOTES.map((m, i) => (
            <i
              key={i}
              style={
                { "--x": m.x, "--y": m.y, "--d": `${m.d}s`, "--s": `${m.s}px` } as CSSProperties
              }
            />
          ))}
        </div>
        <div className="cn-fgs" aria-hidden="true">
          {FOREGROUND.map((f, i) => (
            <img
              key={i}
              data-cn="fg"
              className="cn-fg"
              data-tone={f.tone}
              src={f.src}
              alt=""
              style={{ "--sz": `${f.size}cqh`, "--bl": `${f.blur}px` } as CSSProperties}
            />
          ))}
        </div>
        <span className="cn-leak" data-cn="leak" aria-hidden="true" />
        <span className="cn-flare" data-cn="flare" aria-hidden="true" />
        <p className="cn-sub" data-cn="sub">
          {lead.message}
        </p>
        <span className="cn-vignette" aria-hidden="true" />
        <span className="cn-grain" aria-hidden="true" />
        <div className="cn-bar cn-bar--t" data-cn="bar-t" aria-hidden="true" />
        <div className="cn-bar cn-bar--b" data-cn="bar-b" aria-hidden="true">
          <span data-cn="tc" className="cn-tc">
            SCENE 01 · 00:00:00
          </span>
          <span className="cn-tc cn-tc--r">LOOK 01 / 05</span>
        </div>
        <span className="cn-black" data-cn="black" aria-hidden="true" />
      </div>
    </article>
  );
}
