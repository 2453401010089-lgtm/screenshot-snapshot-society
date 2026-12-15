const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

/** Wind blowing from left to right: a travelling wave bends the trees and ripples the grass in the foreground. */
const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D tex;
uniform float t;

float crown(vec2 q, vec4 b) {
  vec2 d = (q - b.xy) / b.zw;
  float w = exp(-dot(d, d) * 1.6);
  return w * smoothstep(b.y + b.w * 1.1, b.y - b.w * 0.7, q.y);
}

void main() {
  vec2 q = vec2(v.x, 1.0 - v.y);
  float ph = q.x * 6.0 + q.y * 1.6 - t * 1.15;
  float wave = sin(ph) + 0.5 * sin(ph * 2.1 + 1.3 - t * 0.5);
  float gust = 0.62 + 0.38 * sin(q.x * 2.2 - t * 0.4);

  float trees = crown(q, vec4(0.371, 0.562, 0.038, 0.066))
              + crown(q, vec4(0.685, 0.540, 0.047, 0.074))
              + crown(q, vec4(0.622, 0.553, 0.015, 0.026))
              + 0.5 * crown(q, vec4(0.530, 0.582, 0.060, 0.020));
  float grass = smoothstep(0.70, 0.97, q.y);
  float meadow = smoothstep(0.60, 0.72, q.y) * (1.0 - grass);

  float flutter = sin(q.x * 95.0 + t * 3.1 + q.y * 14.0) * 0.0012 * grass;
  float dx = (trees * 0.0075 + grass * (0.0045 + 0.012 * grass) + meadow * 0.0012) * wave * gust + flutter;
  float dy = (trees * 0.0030 + grass * 0.0016) * cos(ph) * gust;
  gl_FragColor = texture2D(tex, v - vec2(dx, -dy));
}`;

/** Draws the picture with the wind applied. Returns a cleanup function; does nothing if WebGL is unavailable. */
export function startWind(
  photo: HTMLElement,
  canvas: HTMLCanvasElement,
  src: string,
  phone: boolean,
) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    powerPreference: "low-power",
  });
  if (!gl) return () => {};
  const make = (type: number, code: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };
  const vs = make(gl.VERTEX_SHADER, VERT);
  const fs = make(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return () => {};
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {};
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(prog, "t");

  let raf = 0;
  let ready = false;
  let visible = false;
  let dead = false;
  const t0 = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    gl.uniform1f(uT, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset["live"] = "";
  };

  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    if (dead) return;
    const w = phone ? 1280 : 1920;
    canvas.width = w;
    canvas.height = Math.round((w * img.naturalHeight) / img.naturalWidth);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    ready = true;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  };
  img.src = src;

  const io = new IntersectionObserver(([e]) => {
    visible = Boolean(e?.isIntersecting);
    if (visible && ready && !raf) raf = requestAnimationFrame(frame);
    if (!visible) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  io.observe(photo);
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    io.disconnect();
  };
}

/** Pollen and a few streaks of wind drifting from left to right over the picture. */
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
