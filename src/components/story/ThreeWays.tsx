import { useEffect, useRef, type CSSProperties } from "react";

import card8 from "@/assets/story/way-card-c.webp";
import card1 from "@/assets/story/way-card-b.webp";
import card7 from "@/assets/story/way-card-a.webp";
import bag from "@/assets/story/way-bag.webp";
import leaves from "@/assets/story/way-leaves.webp";
import lily from "@/assets/story/way-lily.webp";
import rect from "@/assets/story/way-rect.webp";
import rose from "@/assets/story/way-rose.webp";
import round from "@/assets/story/way-round.webp";
import shade from "@/assets/story/way-shade.webp";
import tulip from "@/assets/story/way-tulip.webp";

const BITS = import.meta.glob<string>(
  "@/assets/collection/bits/b{13,15,17,19,20,22,23,44,46,47,55,56,65,76,82,84}.webp",
  { eager: true, query: "?url", import: "default" },
);
// single leaves cut from the window tree itself, so the gust matches the scene it leaves
const LEAVES = import.meta.glob<string>("@/assets/story/leaf-*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

const WAYS = [
  {
    name: "BLOOM CARD",
    kind: "card",
    lead: "Có khi, ta chỉ muốn gửi đi một lời hỏi thăm dịu dàng.",
    text: "Một đóa hoa sáp thơm nằm trong tấm thiệp, nơi lời nhắn và món quà cùng được gửi trao.",
    prints: [
      [card7, "một lời hỏi thăm"],
      [card1, "một ngày nắng"],
      [card8, "một điều muốn nói"],
    ],
  },
  {
    name: "SINGLE BLOOM",
    kind: "single",
    lead: "Có khi, một bông hoa đơn giản đã đủ thay lời muốn nói.",
    text: "Một bông hoa được nâng niu trong thiết kế mica, dành cho những tình cảm giản dị nhưng chân thành.",
    prints: [
      [tulip, "hoa tulip"],
      [rose, "hoa hồng"],
      [lily, "hoa ly"],
    ],
  },
  {
    name: "SIGNATURE BLOOM",
    kind: "signature",
    lead: "Và đôi khi, ta muốn dành tặng ai đó một điều thật đặc biệt.",
    text: "Những thiết kế hoa được phối sẵn, mang vẻ đẹp nổi bật như một tác phẩm dành riêng cho khoảnh khắc đặc biệt.",
    prints: [
      [bag, "túi có quai"],
      [rect, "hộp chữ nhật"],
      [round, "hộp tròn"],
    ],
  },
] as const;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const MOVES = [0.08, 0.3, 0.52, 0.76];
const TRAVEL = 0.09;

/**
 * The three gifts of a gathering ride one slow ring. turn 0, 1, 2 brings each forward
 * in order; along the ring they pass at the sides and never cut through each other.
 */
function ring(prints: HTMLElement[], turn: number) {
  prints.forEach((print, i) => {
    const angle = ((i - turn) * Math.PI * 2) / 3;
    const near = (Math.cos(angle) + 0.5) / 1.5; // 1 in front, 0 at the back
    const x = Math.sin(angle) * 231;
    const y = -105 + Math.cos(angle) * 145;
    print.style.transform = `translate(${x}px, ${y}px) scale(${0.56 + 0.48 * near}) rotate(${Math.sin(angle) * 6}deg)`;
    print.style.zIndex = String(Math.round(near * 100));
    print.style.filter = `brightness(${0.82 + 0.18 * near})`;
    const name = print.querySelector("figcaption");
    if (name) name.style.opacity = String(clamp((near - 0.8) * 5));
  });
}

/** Words arrive one after another; CSS does the timing once the block is switched on. */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={i} className="tw-word" style={{ "--d": from + i } as CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}

/** Three gatherings of gifts on burgundy, with petals and leaves on the air. */
export function ThreeWays() {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".tw-stage");
    const back = section?.querySelector<HTMLCanvasElement>(".tw-air--back");
    const front = section?.querySelector<HTMLCanvasElement>(".tw-air--front");
    const bg = back?.getContext("2d");
    const fg = front?.getContext("2d");
    if (!section || !stage || !back || !front || !bg || !fg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stacks = Array.from(stage.querySelectorAll<HTMLElement>(".tw-stack"));
    const texts = Array.from(stage.querySelectorAll<HTMLElement>(".tw-text"));
    const prints = stacks.map((el) => Array.from(el.querySelectorAll<HTMLElement>(".tw-print")));
    const waited = stacks.map(() => 0); // seconds each gathering has had the stage

    const images = Object.values(BITS).map((src) => {
      const image = new Image();
      image.src = src;
      return image;
    });
    let seed = 5;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const flake = (near: boolean) => ({
      image: Math.floor(rand() * 16),
      x: rand(),
      y: rand(),
      size: near ? 70 + rand() * 60 : 16 + rand() * 30,
      fall: 0.025 + rand() * 0.04 + (near ? 0.03 : 0),
      sway: 0.01 + rand() * 0.035,
      spin: (rand() - 0.5) * 1.6,
      phase: rand() * 6.28,
      vx: 0,
      vy: 0,
      life: Infinity,
    });
    const falling = Array.from({ length: 28 }, () => flake(false));
    const close = Array.from({ length: 4 }, (_, i) => ({
      ...flake(true),
      x: i % 2 ? 0.93 + rand() * 0.05 : 0.01 + rand() * 0.03,
      sway: 0.012,
    }));
    let burst: ReturnType<typeof flake>[] = [];
    const motes = Array.from({ length: 55 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.8 + rand() * 2.4,
      phase: rand() * 6.28,
      speed: 0.3 + rand() * 0.7,
    }));

    let w = 0;
    let h = 0;
    let ratio = 1;
    let raf = 0;
    let shown = -1;
    let then = 0;
    let wind = 0;
    let view = -1;
    let open = 0; // how far the gust has carried the burgundy over the window scene
    const gust = section.querySelector<HTMLCanvasElement>(".tw-gust")!;
    const air = gust.getContext("2d")!;
    const sprites = Object.values(LEAVES).map((src) => {
      const image = new Image();
      image.src = src;
      return image;
    });
    // small leaves, about the size they are on the tree, a few drifting closer
    const leaves = Array.from({ length: 340 }, (_, i) => {
      const size = 0.018 + rand() * 0.022;
      return {
        sprite: Math.floor(rand() * sprites.length),
        dx: (rand() + rand() - 1) * 0.34,
        drift: (rand() - 0.5) * 0.5,
        y: rand() * 1.16 - 0.08,
        size: i % 19 === 5 ? size * 1.9 : size,
        spin: (rand() - 0.5) * 11,
        sway: 0.02 + rand() * 0.09,
        phase: rand() * 6.28,
      };
    }).sort((a, b) => a.size - b.size);

    // leaves sweep left to right; the burgundy follows just behind the thick of them
    const reveal = (top: number, t: number, dt: number) => {
      const target = reduce ? 1 : clamp((window.innerHeight - h - top) / h);
      const limit = dt / 1.3; // a hard flick still shows the gust go by
      open = dt ? open + Math.max(-limit, Math.min(limit, target - open)) : target;
      const front = mix(-0.6, 1.6, open) * w;
      stage.style.visibility = open > 0 ? "" : "hidden";
      const mask =
        open < 1
          ? `linear-gradient(to right, #000 ${front - 0.2 * w}px, transparent ${front + 0.16 * w}px)`
          : "";
      stage.style.maskImage = mask;
      stage.style.setProperty("-webkit-mask-image", mask);

      const blowing = open > 0 && open < 1;
      gust.style.display = blowing ? "block" : "none";
      if (!blowing) return;
      air.setTransform(ratio, 0, 0, ratio, 0, 0);
      air.clearRect(0, 0, w, h);
      const unit = Math.max(w, h * 0.9);
      for (const leaf of leaves) {
        const image = sprites[leaf.sprite]!;
        if (!image.naturalWidth) continue;
        const k = (leaf.size * unit) / Math.max(image.naturalWidth, image.naturalHeight);
        const x = front + (leaf.dx + (open - 0.5) * leaf.drift) * w;
        // the gust lifts as it crosses
        const lift = (0.5 - open) * 0.16;
        const y = (leaf.y + lift + Math.sin(open * 7 + t * 1.3 + leaf.phase) * leaf.sway) * h;
        air.save();
        air.translate(x, y);
        air.rotate(leaf.phase + open * leaf.spin + Math.sin(t * 2 + leaf.phase) * 0.2);
        air.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(open * leaf.spin + leaf.phase)));
        air.drawImage(
          image,
          (-image.naturalWidth * k) / 2,
          (-image.naturalHeight * k) / 2,
          image.naturalWidth * k,
          image.naturalHeight * k,
        );
        air.restore();
      }
    };

    // where stack i sits when the story is at view k (0 = opening, 1..3 = one way, 4 = all)
    const place = (i: number, k: number) => {
      const narrow = w / h < 1;
      const tall = Math.min(h * 0.74, w * (narrow ? 0.68 : 0.46)); // height of a gift
      const unit = tall / 600;
      if (k === 0 || k === 4) {
        // all three together: sized to fit whole in the room left under the words
        const words = texts[k]!;
        const from = words.offsetTop + words.offsetHeight;
        // a gathering reaches 360 units above its centre and 385 below, 660 across
        const s = Math.max(
          0,
          Math.min((h - from - 40) / 745, (w * (narrow ? 0.34 : 0.27)) / 660, unit * 0.62),
        );
        return {
          x: w * (0.5 + (i - 1) * (narrow ? 0.32 : 0.3)),
          y: (from + h) / 2 - 12 * s,
          s,
          r: (i - 1) * (k === 0 ? 3 : 2),
          o: 1,
        };
      }
      const away = i - (k - 1);
      const x = w * (narrow ? 0.5 : 0.7);
      const y = h * (narrow ? 0.73 : 0.52);
      // framed prints are taller than the cards, so they stand a little smaller and higher
      const at = i === 0 ? { x, y, s: unit, r: 0 } : { x, y: y - h * 0.015, s: unit * 0.89, r: 0 };
      // the ones not being talked about wait out of sight, just below or above
      return away === 0 ? { ...at, o: 1 } : { ...at, y: at.y - Math.sign(away) * h * 0.09, o: 0 };
    };

    const scatter = () => {
      const narrow = w / h < 1;
      for (let i = 0; i < 18; i++) {
        const angle = rand() * 6.28;
        const speed = 0.12 + rand() * 0.38;
        burst.push({
          ...flake(false),
          x: (narrow ? 0.5 : 0.69) + Math.cos(angle) * 0.1,
          y: (narrow ? 0.66 : 0.5) + Math.sin(angle) * 0.2,
          size: 16 + rand() * 28,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.14,
          life: 2.6,
        });
      }
    };

    const petals = (
      g: CanvasRenderingContext2D,
      list: ReturnType<typeof flake>[],
      t: number,
      dt: number,
      alpha: number,
    ) => {
      for (const p of list) {
        const image = images[p.image]!;
        p.y += (p.fall + p.vy) * dt;
        p.x += (p.vx + (p.size > 60 ? 0 : wind * 0.4)) * dt;
        p.vx *= 1 - dt * 1.4;
        p.vy *= 1 - dt * 1.4;
        p.life -= dt;
        if (p.life === Infinity) {
          if (p.y > 1.12) p.y = -0.12;
          if (p.x > 1.1) p.x = -0.1;
          if (p.x < -0.1) p.x = 1.1;
        }
        if (!image.naturalWidth) continue;
        const k = p.size / Math.max(image.naturalWidth, image.naturalHeight);
        g.save();
        g.globalAlpha = alpha * clamp(p.life);
        g.translate((p.x + Math.sin(t * 0.9 + p.phase) * p.sway) * w, p.y * h);
        g.rotate(p.phase + t * p.spin);
        g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * p.spin * 1.7 + p.phase)));
        g.drawImage(
          image,
          (-image.naturalWidth * k) / 2,
          (-image.naturalHeight * k) / 2,
          image.naturalWidth * k,
          image.naturalHeight * k,
        );
        g.restore();
      }
    };

    const paint = (p: number, t: number, dt: number) => {
      let at = 0;
      for (const move of MOVES) at += smooth(clamp((p - move) / TRAVEL));
      const k = Math.min(3, Math.floor(at));
      const u = at - k;
      stacks.forEach((el, i) => {
        const from = place(i, k);
        const to = place(i, k + 1);
        // one that is appearing or leaving only rises a little; it never crosses the screen
        const a = from.o ? from : { ...to, y: to.y + h * 0.09 };
        const b = to.o ? to : { ...from, y: from.y - h * 0.09 };
        // the old one is gone before the new one arrives
        const alpha =
          from.o && to.o ? 1 : from.o ? clamp(1 - u * 2.2) : to.o ? clamp((u - 0.5) * 2.2) : 0;
        const float = Math.sin(t * 0.8 + i * 2) * 4;
        el.style.opacity = String(alpha);
        el.style.transform = `translate3d(${mix(a.x, b.x, u)}px, ${mix(a.y, b.y, u) + float}px, 0) scale(${mix(a.s, b.s, u)}) rotate(${mix(a.r, b.r, u)}deg) translate(-50%, -50%)`;
        const live = Math.abs(at - (i + 1)) < 0.2;
        el.toggleAttribute("data-live", live);
        // the first gift stands a while, then the ring turns twice, unhurried
        if (live && open > 0.85) waited[i]! += dt;
        else if (alpha === 0) waited[i] = 0;
        const seen = waited[i]!;
        ring(prints[i]!, smooth(clamp((seen - 1.3) / 1.4)) + smooth(clamp((seen - 3.6) / 1.4)));
      });
      const now = Math.round(at);
      const settled = Math.abs(at - now) < 0.3;
      texts.forEach((el, i) => el.toggleAttribute("data-on", open > 0.85 && settled && i === now));
      if (settled && now !== view) {
        if (view >= 0 && now > 0) scatter();
        view = now;
      }

      burst = burst.filter((f) => f.life > 0);
      for (const [g, canvas] of [
        [bg, back],
        [fg, front],
      ] as const) {
        g.setTransform(ratio, 0, 0, ratio, 0, 0);
        g.clearRect(0, 0, canvas.width, canvas.height);
      }
      bg.globalCompositeOperation = "lighter";
      for (const m of motes) {
        const x = (m.x + Math.sin(t * 0.3 * m.speed + m.phase) * 0.03) * w;
        const y = ((((m.y - t * 0.012 * m.speed) % 1) + 1) % 1) * h;
        const r = m.r * 4;
        const light = bg.createRadialGradient(x, y, 0, x, y, r);
        const a = 0.25 + 0.4 * Math.abs(Math.sin(t * m.speed + m.phase));
        light.addColorStop(0, `rgba(255,226,170,${a})`);
        light.addColorStop(1, "rgba(255,190,120,0)");
        bg.fillStyle = light;
        bg.fillRect(x - r, y - r, r * 2, r * 2);
      }
      bg.globalCompositeOperation = "source-over";
      petals(bg, falling, t, dt, 0.9);
      petals(bg, burst, t, dt, 1);
      petals(fg, close, t, dt, 0.85);
    };

    const tick = (time: number) => {
      const box = section.getBoundingClientRect();
      const q = reduce
        ? 1
        : clamp((window.innerHeight - 2 * h - box.top) / Math.max(1, box.height - 2 * h));
      const dt = Math.min(0.05, (time - (then || time)) / 1000);
      then = time;
      if (shown < 0) shown = q;
      const limit = dt / 5;
      const step =
        Math.abs(q - shown) < 0.0003
          ? q - shown
          : Math.max(-limit, Math.min(limit, (q - shown) * 0.09));
      shown += step;
      wind = mix(wind, step * 18, 0.06);
      reveal(box.top, time / 1000, dt);
      paint(shown, reduce ? 0 : time / 1000, reduce ? 0 : dt);
      raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      back.width = front.width = gust.width = w * ratio;
      back.height = front.height = gust.height = h * ratio;
      gust.style.width = `${w}px`;
      gust.style.height = `${h}px`;
      reveal(section.getBoundingClientRect().top, 0, 0);
      paint(Math.max(0, shown), 0, 0);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        then = 0;
        raf = requestAnimationFrame(tick);
      } else gust.style.display = "none";
    });
    resize();
    io.observe(section);
    window.addEventListener("resize", resize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section ref={root} className="tw" aria-label="Three expressions of feeling">
      <canvas className="tw-gust" aria-hidden="true" />
      <div className="tw-stage">
        <span className="tw-beams" aria-hidden="true" />
        <img className="tw-shade tw-shade--left" src={shade} alt="" />
        <img className="tw-shade tw-shade--right" src={shade} alt="" />
        <img className="tw-branch tw-branch--left" src={leaves} alt="" />
        <img className="tw-branch tw-branch--right" src={leaves} alt="" />
        <canvas className="tw-air tw-air--back" aria-hidden="true" />

        {WAYS.map((way) => (
          <div key={way.name} className={`tw-stack tw-stack--${way.kind}`}>
            {way.prints.map(([src, caption], i) => (
              <figure key={caption} className={`tw-print tw-print--${i}`}>
                <img src={src} alt={`${way.name}: ${caption}`} />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        ))}

        <div className="tw-text tw-text--top">
          <p className="tw-kicker">Three Expressions of Feeling</p>
          <p className="tw-lead">
            <Words text="Không phải cảm xúc nào cũng cần được nói thành lời. Và cũng không phải món quà nào cũng cần mang cùng một hình dáng." />
          </p>
          <p className="tw-soft">Đó là lý do MADE TO BLOOM có ba cách thể hiện.</p>
        </div>
        {WAYS.map((way) => (
          <div key={way.name} className="tw-text tw-text--side">
            <p className="tw-lead">
              <Words text={way.lead} />
            </p>
            <h2 aria-label={way.name}>
              {way.name.split(" ").map((word, row) => (
                <span key={word} aria-hidden="true">
                  {[...word].map((letter, i) => (
                    <i key={i} style={{ "--d": row * 6 + i } as CSSProperties}>
                      {letter}
                    </i>
                  ))}
                </span>
              ))}
            </h2>
            <p className="tw-soft">{way.text}</p>
          </div>
        ))}
        <div className="tw-text tw-text--top">
          <p className="tw-soft">
            Dù là thiệp hay những thiết kế mica với hộp tròn, hộp chữ nhật và túi có quai, mỗi món
            quà đều mang một cách nói riêng.
          </p>
          <p className="tw-finale">
            <Words text="Different forms. One language of feelings." from={4} />
          </p>
        </div>

        <canvas className="tw-air tw-air--front" aria-hidden="true" />
      </div>
    </section>
  );
}
