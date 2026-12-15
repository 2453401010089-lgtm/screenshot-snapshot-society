import canopy from "@/assets/about/promise-canopy.webp";

const LEAF_COLORS = ["#8cb83a", "#a6c94a", "#6e9a2c", "#b7d45e", "#7fae35", "#5f8a28"];
const WIND_LEAVES = Array.from({ length: 24 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const big = r(2);
  return {
    ox: Math.round(38 + r(1) * 50),
    oy: Math.round(22 + r(9) * 50),
    s: Math.round(12 + big * big * 64),
    c: LEAF_COLORS[Math.floor(r(3) * LEAF_COLORS.length)] as string,
    d: Math.round(100 + r(4) * 100) / 10,
    dl: -Math.round(r(5) * 190) / 10,
    dx: -Math.round(30 + r(6) * 88),
    dy: Math.round(18 + r(10) * 82),
    wob: Math.round((r(11) - 0.5) * 24),
    r1: Math.round(r(8) * 900 - 300),
  };
});

/** The leafy canopy from the Warranty page, with leaves shaken loose (styles: .ab-pm-tree / .ab-pm-wind). */
export function CanopyWind() {
  return (
    <div className="ab-pm-tree">
      <img className="ab-pm-canopy" src={canopy} alt="" />
      <div className="ab-pm-wind">
        {WIND_LEAVES.map((l, i) => (
          <i
            key={i}
            style={
              {
                "--ox": `${l.ox}%`,
                "--oy": `${l.oy}%`,
                "--s": `${l.s}px`,
                "--c": l.c,
                "--d": `${l.d}s`,
                "--dl": `${l.dl}s`,
                "--dx": `${l.dx}vw`,
                "--dy": `${l.dy}vh`,
                "--wob": `${l.wob}vh`,
                "--r1": `${l.r1}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
