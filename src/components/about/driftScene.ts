/** Pale pollen motes and faint streaks drifting slowly across the meadow, left to right. */
export function startDrift(canvas: HTMLCanvasElement, stage: HTMLElement, phone: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  let w = 0;
  let h = 0;
  const measure = () => {
    const r = stage.getBoundingClientRect();
    w = r.width;
    h = r.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(stage);

  const motes = Array.from({ length: phone ? 26 : 52 }, () => ({
    x: Math.random(),
    y: 0.3 + Math.random() * 0.7,
    r: 0.8 + Math.random() ** 2 * 2.6,
    v: 0.5 + Math.random() * 1.3,
    ph: Math.random() * 6.28,
    a: 0.3 + Math.random() * 0.5,
  }));
  const streaks = Array.from({ length: phone ? 3 : 6 }, (_, i) => ({
    x: Math.random(),
    y: 0.22 + (i / 6) * 0.6 + Math.random() * 0.06,
    len: 0.12 + Math.random() * 0.16,
    v: 0.0011 + Math.random() * 0.0012,
  }));

  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(48, now - (last || now)) / 16.67;
    last = now;
    ctx.clearRect(0, 0, w, h);
    for (const s of streaks) {
      s.x += s.v * dt;
      if (s.x - s.len > 1) {
        s.x = -0.05;
        s.y = 0.2 + Math.random() * 0.6;
      }
      const x0 = (s.x - s.len) * w;
      const x1 = s.x * w;
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, "rgba(255,246,236,0)");
      g.addColorStop(0.7, "rgba(255,246,236,0.16)");
      g.addColorStop(1, "rgba(255,246,236,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x0, s.y * h, x1 - x0, 1.2);
    }
    for (const m of motes) {
      m.x += (m.v * 0.0011 + 0.0006 * Math.sin(now * 0.0008 + m.ph)) * dt;
      m.y += Math.sin(now * 0.0011 + m.ph) * 0.0003 * dt;
      if (m.x > 1.04) {
        m.x = -0.04;
        m.y = 0.3 + Math.random() * 0.7;
      }
      ctx.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(now * 0.002 + m.ph));
      ctx.fillStyle = "#fff4e0";
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  const io = new IntersectionObserver(([e]) => {
    if (e?.isIntersecting && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
    if (!e?.isIntersecting) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  io.observe(stage);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
  };
}
