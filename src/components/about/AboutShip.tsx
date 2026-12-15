import { useEffect, useMemo, useRef, useState } from "react";

import bag from "@/assets/about/ship-bag.webp";
import box from "@/assets/about/care-box.webp";
import wall from "@/assets/about/ship-wall.webp";
import { PACKAGING, PACKAGING_ORDER, formatVND } from "@/lib/catalog";
import { FREE_SHIPPING_RADIUS_KM, STANDARD_SHIPPING_FEE } from "@/lib/delivery";

const STEPS = [
  {
    t: "Chuẩn bị đơn hàng",
    d: "Cửa hàng xác nhận mẫu, lời nhắn và thời gian giao bạn đã chọn.",
  },
  {
    t: "Đóng gói",
    d: "Sản phẩm được kiểm tra, cố định và bảo vệ để hạn chế trầy xước, nứt vỡ hay xô lệch bố cục hoa, rồi đựng trong túi giấy MADE TO BLOOM. Bloom Card có bao bì bảo vệ riêng, tránh gập và ẩm.",
  },
  {
    t: "Vận chuyển",
    d: "Món quà được mang đi từ cửa hàng tại Tân Định đến địa chỉ của người nhận.",
  },
  {
    t: "Giao đến người nhận",
    d: "Món quà được trao tận tay người nhận trong khung giờ đã xác nhận.",
  },
] as const;

type Map = {
  box: string;
  store: [number, number];
  ring: number;
  near: [number, number];
  home: [number, number];
  path: string;
  bag: number;
  streets: string[];
};

const WIDE: Map = {
  box: "0 0 1200 640",
  store: [210, 470],
  ring: 165,
  near: [320, 392],
  home: [1010, 170],
  path: "M210,470 C330,525 420,330 560,385 S770,525 870,335 S965,205 1010,170",
  bag: 128,
  streets: [
    "M0,120 C200,80 380,160 600,110 S1000,60 1200,100",
    "M0,300 C240,250 420,330 640,280 S1000,230 1200,270",
    "M0,560 C220,520 460,600 700,540 S1040,500 1200,540",
    "M140,0 C170,160 110,300 150,460 S120,600 150,640",
    "M470,0 C500,140 440,300 480,420 S520,560 490,640",
    "M820,0 C850,130 790,300 830,430 S870,560 840,640",
    "M1100,0 C1120,150 1070,300 1110,420 S1140,560 1110,640",
  ],
};
const TALL: Map = {
  box: "0 0 390 520",
  store: [92, 430],
  ring: 88,
  near: [146, 384],
  home: [300, 92],
  path: "M92,430 C150,470 250,420 215,340 S110,300 180,230 S320,190 300,92",
  bag: 84,
  streets: [
    "M0,90 C100,60 200,120 390,80",
    "M0,230 C120,190 240,260 390,210",
    "M0,390 C110,350 250,430 390,380",
    "M70,0 C90,140 50,300 80,520",
    "M200,0 C220,140 180,300 210,520",
    "M330,0 C350,140 310,300 340,520",
  ],
};

const PETALS = Array.from({ length: 16 }, (_, i) => ({
  a: (i / 16) * Math.PI * 2 + (i % 3) * 0.2,
  d: 46 + ((i * 23) % 40),
  delay: ((i * 0.05) % 0.5).toFixed(2),
}));

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);

const ROADS = {
  wide: [
    { d: "M0,150 C300,110 520,210 800,160 S1100,90 1200,120", name: "Điện Biên Phủ" },
    { d: "M0,335 C250,300 500,385 760,340 S1050,280 1200,300", name: "Hai Bà Trưng" },
    { d: "M330,0 C350,180 300,330 340,470 S380,600 360,640", name: "Đinh Tiên Hoàng" },
    { d: "M910,0 C940,150 880,330 920,470 S960,600 940,640", name: "" },
  ],
  tall: [
    { d: "M0,112 C120,80 250,150 390,100", name: "Điện Biên Phủ" },
    { d: "M0,305 C110,270 260,340 390,290", name: "Hai Bà Trưng" },
    { d: "M120,0 C140,160 100,360 130,520", name: "Đinh Tiên Hoàng" },
    { d: "M290,0 C300,150 270,350 300,520", name: "" },
  ],
};
const PARKS = {
  wide: [
    [0.18, 0.1, 0.13, 0.17],
    [0.4, 0.72, 0.11, 0.17],
    [0.8, 0.6, 0.1, 0.17],
    [0.5, 0.05, 0.07, 0.1],
  ],
  tall: [
    [0.08, 0.12, 0.32, 0.12],
    [0.56, 0.6, 0.3, 0.12],
    [0.06, 0.72, 0.2, 0.1],
  ],
} as const;
const LOTS = ["#f6d3d8", "#f9dfc4", "#e5dbf1", "#f3c9d1", "#ffe8d4"];

/** The printed map: river, parks, city blocks, main roads, compass and a scale bar tied to the 3 km ring. */
function MapArt({ m, tall, uid }: { m: Map; tall: boolean; uid: string }) {
  const [w, h] = m.box.split(" ").slice(2).map(Number) as [number, number];
  const key = tall ? "tall" : "wide";
  const art = useMemo(() => {
    const riverAt = (t: number) =>
      tall ? h * (0.5 + 0.04 * Math.sin(t * 5 + 0.5)) : w * (0.64 + 0.05 * Math.sin(t * 5.2 + 0.8));
    let river = "";
    for (let i = 0; i <= 50; i++) {
      const t = i / 50;
      const a = riverAt(t);
      river += `${i ? "L" : "M"}${(tall ? t * w : a).toFixed(1)},${(tall ? a : t * h).toFixed(1)}`;
    }
    const parks = PARKS[key].map(([x, y, pw, ph]) => [x * w, y * h, pw * w, ph * h] as const);
    const cell = w / 26;
    const lots: { x: number; y: number; w: number; h: number; c: string }[] = [];
    for (let gy = 0; gy < h / cell; gy++)
      for (let gx = 0; gx < w / cell; gx++) {
        const hsh = (gx * 73 + gy * 151 + gx * gy * 17) % 12;
        if (hsh < 2) continue;
        const x = gx * cell + 5;
        const y = gy * cell + 5;
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        const r = riverAt(tall ? cx / w : cy / h);
        if (Math.abs((tall ? cy : cx) - r) < (tall ? h : w) * 0.07) continue;
        if (
          parks.some(
            ([px, py, pw, ph]) =>
              cx > px - 8 && cx < px + pw + 8 && cy > py - 8 && cy < py + ph + 8,
          )
        )
          continue;
        lots.push({
          x,
          y,
          w: cell - 10 - (hsh % 3) * 3,
          h: cell - 10 - (hsh % 4) * 2,
          c: LOTS[hsh % 5]!,
        });
      }
    return { river, parks, lots };
  }, [tall, key, w, h]);
  const roads = ROADS[key];
  return (
    <g className="ab-sh-art">
      <g>
        {art.lots.map((l, i) => (
          <rect key={i} x={l.x} y={l.y} width={l.w} height={l.h} rx="2.5" fill={l.c} />
        ))}
      </g>
      {art.parks.map(([x, y, pw, ph], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width={pw}
          height={ph}
          rx={Math.min(pw, ph) * 0.3}
          className="ab-sh-park"
        />
      ))}
      <path d={art.river} className="ab-sh-riverbank" />
      <path d={art.river} className="ab-sh-river" />
      <path d={art.river} className="ab-sh-riverglint" />
      {roads.map((r, i) => (
        <g key={i}>
          <path d={r.d} className="ab-sh-road-c" />
          <path id={`${uid}-r${i}`} d={r.d} className="ab-sh-road" />
        </g>
      ))}
      {roads.map((r, i) =>
        r.name ? (
          <text key={i} className="ab-sh-roadtxt" dy="-5">
            <textPath href={`#${uid}-r${i}`} startOffset="30%">
              {r.name.toUpperCase()}
            </textPath>
          </text>
        ) : null,
      )}
      <path id={`${uid}-rv`} d={art.river} fill="none" />
      <text className="ab-sh-rivertxt">
        <textPath href={`#${uid}-rv`} startOffset={tall ? "58%" : "62%"}>
          SÔNG SÀI GÒN
        </textPath>
      </text>
      <rect x="8" y="8" width={w - 16} height={h - 16} className="ab-sh-frame" />
      <rect x="15" y="15" width={w - 30} height={h - 30} className="ab-sh-frame ab-sh-frame2" />
      <g className="ab-sh-scale" transform={`translate(${tall ? 28 : 40} ${h - (tall ? 38 : 44)})`}>
        <path d={`M0,0 H${m.ring} M0,-5 V5 M${m.ring},-5 V5`} />
        <text x={m.ring / 2} y="-9" textAnchor="middle">
          3 KM
        </text>
      </g>
      <g
        className="ab-sh-compass"
        transform={`translate(${w - (tall ? 52 : 76)} ${h - (tall ? 56 : 78)})`}
      >
        <circle r="26" />
        <path d="M0,-24 L5,0 L0,24 L-5,0 Z" />
        <path d="M-24,0 L0,-5 L24,0 L0,5 Z" className="ab-sh-compass2" />
        <text y="-31" textAnchor="middle">
          N
        </text>
      </g>
    </g>
  );
}

/** One third of the folded paper map: the same streets, ring and pins as the real map, without the journey. */
function FoldFace({ m, i, tall }: { m: Map; i: number; tall: boolean }) {
  const [vw, vh] = m.box.split(" ").slice(2).map(Number) as [number, number];
  return (
    <div className="ab-sh-face" data-i={i}>
      <svg
        viewBox={m.box}
        preserveAspectRatio="none"
        style={{ left: `${i * -100}%`, width: "300%" }}
        width={vw}
        height={vh}
      >
        <rect className="ab-sh-paper" width="100%" height="100%" />
        <MapArt m={m} tall={tall} uid={`mapf${i}`} />
        <circle className="ab-sh-ring" cx={m.store[0]} cy={m.store[1]} r={m.ring} />
        <path className="ab-sh-route" d={m.path} />
        <circle className="ab-sh-pin" cx={m.store[0]} cy={m.store[1]} r="9" />
        <circle className="ab-sh-pin" cx={m.home[0]} cy={m.home[1]} r="9" />
      </svg>
    </div>
  );
}

/** SHIPPING & DELIVERY: the gift is boxed, bagged and travels across a paper map to the door as you scroll. */
const LEAF_COLORS = ["#4d5607", "#566a1c", "#6b7d2a", "#3f4d0a", "#7a8a35"];
const WIND_LEAVES = Array.from({ length: 11 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    t: Math.round(6 + r(1) * 78),
    s: Math.round(62 + r(2) * 52),
    c: LEAF_COLORS[Math.floor(r(3) * LEAF_COLORS.length)],
    of: Math.round(r(4) * 45) / 100,
    w: Math.round(45 + r(5) * 25) / 100,
    dy: Math.round((r(6) - 0.4) * 140),
    r0: Math.round(r(7) * 360),
    r1: Math.round(r(8) * 720 - 180),
  };
});

export function AboutShip() {
  const track = useRef<HTMLDivElement | null>(null);
  const windRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const progRef = useRef<SVGPathElement | null>(null);
  const bagRef = useRef<SVGGElement | null>(null);
  const mapRef = useRef<SVGSVGElement | null>(null);
  const foldRef = useRef<HTMLDivElement | null>(null);
  const [tall, setTall] = useState(false);
  const m = tall ? TALL : WIDE;

  useEffect(() => {
    const box = windRef.current;
    if (!box) return;
    const leaves = Array.from(box.children) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const sec = box.parentElement as HTMLElement;
      const top = sec.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, (vh * 1.05 - top) / (vh * 1.35)));
      const vw = window.innerWidth;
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
    const mq = window.matchMedia("(max-width: 899px)");
    const on = () => setTall(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = track.current;
    const stage = el?.querySelector<HTMLElement>(".ab-sh-stage");
    const path = pathRef.current;
    const prog = progRef.current;
    const bagG = bagRef.current;
    const mapEl = mapRef.current;
    const fold = foldRef.current;
    if (!el || !stage || !path || !prog || !bagG || !mapEl || !fold) return;
    const len = path.getTotalLength();
    prog.style.strokeDasharray = `${len} ${len}`;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let step = -1;
    let target = 0;
    let p = 0;
    const [sx, sy] = m.store;
    const INTRO = reduce ? 0 : 0.26; // the folded map stands, opens, and zooms before the journey starts
    const [vw, vh] = m.box.split(" ").slice(2).map(Number) as [number, number];
    const fo = fold.querySelector<HTMLElement>(".ab-sh-fo2");
    const fo3 = fold.querySelector<HTMLElement>(".ab-sh-fo3");
    const shadow = fold.querySelector<HTMLElement>(".ab-sh-fshadow");
    let W = 0;
    let H = 0;
    const measure = () => {
      const r = mapEl.getBoundingClientRect();
      const k = Math.min(r.width / vw, r.height / vh);
      W = vw * k;
      H = vh * k;
      fold.style.setProperty("--W", `${W.toFixed(1)}px`);
      fold.style.setProperty("--H", `${H.toFixed(1)}px`);
    };
    measure();

    const unfold = (u: number) => {
      const stand = tall ? 0.64 : Math.min(0.78, 0.82 * (stage.clientHeight / Math.max(1, H)));
      const e = ease(clamp((u - 0.2) / 0.45));
      const z = ease(clamp((u - 0.62) / 0.38));
      const theta = 72 * (1 - e);
      const kk = stand + (1 - stand) * z;
      const turn = (-20 + 26 * clamp(u / 0.5)) * (1 - e);
      const cos = Math.cos((theta * Math.PI) / 180);
      fold.style.setProperty("--u", u.toFixed(3));
      fold.style.setProperty("--z", z.toFixed(3));
      fold.style.setProperty("--a", `${theta.toFixed(2)}deg`);
      fold.style.setProperty("--a2", `${(-2 * theta).toFixed(2)}deg`);
      fold.style.setProperty("--a3", `${(2 * theta).toFixed(2)}deg`);
      fold.style.setProperty("--sh", (Math.sin((theta * Math.PI) / 180) * 0.9).toFixed(3));
      if (fo) fo.style.transform = `rotateY(${turn.toFixed(2)}deg) scale(${kk.toFixed(4)})`;
      if (fo3) fo3.style.transform = `translateX(${((-W * cos) / 2).toFixed(1)}px)`;
      if (shadow) {
        shadow.style.transform = `translate(0, ${((H * kk) / 2 - 10).toFixed(1)}px) scaleX(${(0.25 + cos * 0.75 + z * 0.1).toFixed(3)})`;
        shadow.style.opacity = String(0.9 * (1 - z));
      }
      fold.style.opacity = String(1 - clamp((u - 0.96) / 0.04));
      fold.style.visibility = u >= 1 ? "hidden" : "visible";
      mapEl.style.opacity = String(clamp((u - 0.93) / 0.07));
      fold.dataset["hint"] = u < 0.12 ? "1" : "0";
    };

    const draw = () => {
      const u = INTRO ? clamp(p / INTRO) : 1;
      if (INTRO) unfold(u);
      const stepIntro = u < 1 ? "1" : "0";
      if (stage.dataset["intro"] !== stepIntro) stage.dataset["intro"] = stepIntro;
      const q = INTRO ? clamp((p - INTRO) / (1 - INTRO)) : p;
      const p2 = q;
      const drop = ease(clamp((p2 - 0.2) / 0.18));
      const t = ease(clamp((p2 - 0.42) / 0.4));
      const pt = path.getPointAtLength(t * len);
      const bob = t > 0 && t < 1 ? Math.sin(t * 40) * 2.5 : 0;
      const x = t > 0 ? pt.x : sx;
      const y = (t > 0 ? pt.y : sy) + (1 - drop) * -220 + bob;
      bagG.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      bagG.style.opacity = String(clamp(drop * 1.4));
      prog.style.strokeDashoffset = String(len * (1 - t));
      const s = p2 < 0.2 ? 1 : p2 < 0.42 ? 2 : p2 < 0.82 ? 3 : 4;
      if (s !== step) {
        step = s;
        stage.dataset["step"] = String(s);
      }
    };
    const read = () => {
      const r = el.getBoundingClientRect();
      const span = el.offsetHeight - stage.offsetHeight;
      target = clamp(-r.top / Math.max(1, span));
    };
    const frame = () => {
      raf = 0;
      p += (target - p) * (reduce ? 1 : 0.14);
      draw();
      if (Math.abs(target - p) > 0.0005) raf = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      read();
      if (!raf) raf = requestAnimationFrame(frame);
    };
    read();
    p = target;
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onResize = () => {
      measure();
      onScroll();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [m, tall]);

  const fee = formatVND(STANDARD_SHIPPING_FEE);
  const [sx, sy] = m.store;
  const [hx, hy] = m.home;
  const [nx, ny] = m.near;
  const bw = m.bag;
  const bh = (bw * 594) / 623;
  const boxW = bw * 0.78;

  return (
    <section
      id="ab-ship"
      className="ab-sh"
      aria-labelledby="ab-ship-h"
      style={{ "--wall": `url(${wall})` } as React.CSSProperties}
    >
      <div className="ab-sh-bgwrap" aria-hidden="true">
        <div className="ab-sh-bg" />
        <i className="ab-sh-bgtop" />
        <i className="ab-sh-bgbot" />
      </div>
      <div className="ab-sh-wind" aria-hidden="true" ref={windRef}>
        {WIND_LEAVES.map((l, i) => (
          <i
            key={i}
            style={
              {
                "--t": `${l.t}%`,
                "--s": `${l.s}px`,
                "--c": l.c,
                "--of": l.of,
                "--w": l.w,
                "--dy": `${l.dy}px`,
                "--r0": `${l.r0}deg`,
                "--r1": `${l.r1}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="ab-wrap ab-sh-head">
        <header className="ab-head">
          <p className="ab-mark" data-ab>
            THE JOURNEY OF A BLOOM
          </p>
          <h2 id="ab-ship-h" className="ab-h" data-ab>
            SHIPPING <em>&amp;</em> DELIVERY
          </h2>
          <p className="ab-sh-lead" data-ab>
            Món quà được mang từ cửa hàng đến đúng địa chỉ bạn cung cấp.
          </p>
        </header>
      </div>

      <div className="ab-sh-track" ref={track}>
        <div className="ab-sh-stage" data-step="1">
          <div className="ab-sh-mapbox">
            <svg
              ref={mapRef}
              className="ab-sh-map"
              viewBox={m.box}
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="Hành trình món quà từ cửa hàng đến địa chỉ người nhận"
            >
              <rect className="ab-sh-paper" width="100%" height="100%" />
              <MapArt m={m} tall={tall} uid="mapm" />

              <circle className="ab-sh-ring" cx={sx} cy={sy} r={m.ring} />
              <text className="ab-sh-ringtxt" x={sx} y={sy - m.ring - 10} textAnchor="middle">
                ≤ {FREE_SHIPPING_RADIUS_KM} KM · MIỄN PHÍ
              </text>

              <path ref={pathRef} className="ab-sh-route" d={m.path} />
              <path ref={progRef} className="ab-sh-routeon" d={m.path} />

              <g className="ab-sh-near" transform={`translate(${nx} ${ny})`}>
                <circle r="6" />
                <text y="-12" textAnchor="middle">
                  0đ
                </text>
              </g>

              <g className="ab-sh-store" transform={`translate(${sx} ${sy})`}>
                <circle className="ab-sh-pulse" r="12" />
                <circle r="9" />
                <text y="30" textAnchor="middle">
                  MADE TO BLOOM
                </text>
                <text className="ab-sh-sub" y="46" textAnchor="middle">
                  Tân Định
                </text>
              </g>

              <g className="ab-sh-home" transform={`translate(${hx} ${hy})`}>
                <circle className="ab-sh-pulse" r="12" />
                <path d="M0,-4 L11,-14 L22,-4 L22,12 L-0,12 Z" transform="translate(-11 -2)" />
                <text y="34" textAnchor="middle">
                  ĐỊA CHỈ NGƯỜI NHẬN
                </text>
                <g className="ab-sh-fee" transform="translate(0 52)">
                  <rect x="-100" y="-16" width="200" height="30" rx="15" />
                  <text y="4" textAnchor="middle">
                    {`> ${FREE_SHIPPING_RADIUS_KM} KM · ${fee}`}
                  </text>
                </g>
                <g className="ab-sh-petals">
                  {PETALS.map((pt, i) => (
                    <ellipse
                      key={i}
                      rx="5"
                      ry="2.6"
                      style={
                        {
                          "--px": `${(Math.cos(pt.a) * pt.d).toFixed(1)}px`,
                          "--py": `${(Math.sin(pt.a) * pt.d - 18).toFixed(1)}px`,
                          animationDelay: `${pt.delay}s`,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </g>
              </g>

              <g
                className="ab-sh-slip"
                transform={`translate(${tall ? sx + 40 : sx + 205} ${tall ? sy - 165 : sy - 285}) scale(1.28)`}
              >
                <rect width="168" height="104" rx="5" />
                <text x="14" y="24" className="ab-sh-slip-h">
                  ĐƠN HÀNG
                </text>
                <text x="14" y="50">
                  ✓ Mẫu hoa
                </text>
                <text x="14" y="70">
                  ✓ Lời nhắn
                </text>
                <text x="14" y="90">
                  ✓ Thời gian giao
                </text>
              </g>

              <image
                className="ab-sh-box"
                href={box}
                x={sx - boxW / 2}
                y={sy - boxW * 0.9}
                width={boxW}
                height={boxW}
              />
              <g ref={bagRef} className="ab-sh-bag" style={{ opacity: 0 }}>
                <ellipse cx="0" cy="3" rx={bw * 0.42} ry="6" className="ab-sh-shadow" />
                <image href={bag} x={-bw / 2} y={-bh + 2} width={bw} height={bh} />
              </g>
            </svg>
            <div className="ab-sh-fold" ref={foldRef} data-hint="1" aria-hidden="true">
              <i className="ab-sh-fshadow" />
              <div className="ab-sh-fo">
                <div className="ab-sh-fo2">
                  <div className="ab-sh-fo3">
                    <div className="ab-sh-pn">
                      <FoldFace m={m} i={0} tall={tall} />
                      <div className="ab-sh-pn">
                        <FoldFace m={m} i={1} tall={tall} />
                        <div className="ab-sh-pn">
                          <FoldFace m={m} i={2} tall={tall} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="ab-sh-hint">Cuộn để mở bản đồ</p>
            </div>
          </div>

          <div className="ab-sh-card">
            <svg className="ab-sh-pm" viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <path id="ab-sh-pmr" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
              </defs>
              <circle cx="60" cy="60" r="55" />
              <circle cx="60" cy="60" r="33" />
              <text className="ab-sh-pmt">
                <textPath href="#ab-sh-pmr" textLength="262">
                  MADE TO BLOOM · TÂN ĐỊNH ·
                </textPath>
              </text>
              <text x="60" y="66" textAnchor="middle" className="ab-sh-pmm">
                MTB
              </text>
            </svg>
            {STEPS.map((s, i) => (
              <article key={s.t} className="ab-sh-step" data-n={i + 1}>
                <span className="ab-sh-no" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </article>
            ))}
            <ol className="ab-sh-prog" aria-hidden="true">
              {["Chuẩn bị", "Đóng gói", "Vận chuyển", "Giao hàng"].map((t) => (
                <li key={t}>
                  <i />
                  {t}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="ab-wrap ab-sh-foot">
        <dl className="ab-sh-facts">
          <div data-ab>
            <dt>DELIVERY AREA</dt>
            <dd>
              <strong>TP. Hồ Chí Minh</strong>
              Hiện chỉ nhận giao đến địa chỉ tại TP. Hồ Chí Minh, xuất phát từ cửa hàng ở Tân Định.
            </dd>
          </div>
          <div data-ab>
            <dt>SHIPPING FEE</dt>
            <dd>
              <strong>0đ · {fee}</strong>
              Miễn phí trong bán kính {FREE_SHIPPING_RADIUS_KM} km tính từ cửa hàng; ngoài{" "}
              {FREE_SHIPPING_RADIUS_KM} km là {fee} cho mỗi đơn hàng.
            </dd>
          </div>
        </dl>
        <aside className="ab-sh-transit" data-ab>
          <h3>IN TRANSIT</h3>
          <div>
            <p>
              <b>Quy cách đóng gói.</b> Hoa được giao trong chính bao bì mica của mẫu —{" "}
              {PACKAGING_ORDER.map((p) => PACKAGING[p].label.toLowerCase()).join(", ")} — còn Bloom
              Card trong bao bì bảo vệ riêng. Mọi đơn hàng đều được đựng trong túi giấy MADE TO
              BLOOM.
            </p>
            <p>
              <b>Khi đơn hàng đến chậm.</b> Nếu quá khung giờ đã xác nhận mà bạn chưa nhận được
              hàng, hãy liên hệ cửa hàng để được cập nhật tình trạng đơn.
            </p>
            <p>
              <b>Khi sản phẩm gặp vấn đề.</b> Hãy chụp ảnh hoặc quay video ngay lúc nhận và gửi cho
              cửa hàng; cách xử lý được nêu ở phần{" "}
              <a href="#ab-promise">WARRANTY &amp; PRODUCT COMMITMENT</a>.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
