import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

export type Kind = "bag" | "round" | "rect";

export interface ProductSpec {
  kind: Kind;
  img: string;
  set: number;
}

export interface FrameInfo {
  /** where the camera is along the tour: 0 = arrival, 1..5 = the five stations, 6 = the last wall */
  s: number;
  /** 0 → 1: how far the camera has flown in on a chosen piece */
  fo: number;
}

export interface ShowroomOptions {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  products: ProductSpec[];
  hdr: string;
  petal: string;
  low: boolean;
  reduce: boolean;
  /** scroll position of the tour, 0 → 1 */
  getScroll: () => number;
  onFrame: (f: FrameInfo) => void;
  onHover: (index: number | null) => void;
  onPick: (index: number) => void;
}

export interface Showroom {
  setFocus: (index: number | null) => void;
  dispose: () => void;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const SIZE: Record<Kind, { h: number; ph: number; r: number; w: number; d: number }> = {
  bag: { h: 1.3, ph: 0.62, r: 0.5, w: 0, d: 0 },
  round: { h: 0.98, ph: 0.4, r: 0.38, w: 0, d: 0 },
  rect: { h: 0.84, ph: 0.28, r: 0, w: 0.92, d: 0.66 },
};
const STATION_DIST = [12, 22, 32, 42, 52];
const TINTS = ["#f0a99a", "#f6c39b", "#f2bccb", "#dfe3b5", "#b7d1ec"];
const HALL_W = 5.2;
const HALL_H = 5.4;
const SIDE = 2.4; // how far a station stands off the middle of the hall

const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const radialTex = (inner: string, outer: string) =>
  canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, inner);
    r.addColorStop(1, outer);
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });

const rand = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const floorTexture = () =>
  canvasTex(1024, 1024, (g) => {
    const r = rand(7);
    g.fillStyle = "#d9c6aa";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = `rgba(${120 + r() * 60},${95 + r() * 40},${60 + r() * 30},${r() * 0.07})`;
      g.fillRect(r() * 1024, r() * 1024, 1 + r() * 3, 1 + r() * 2);
    }
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = `rgba(150,115,80,${0.035 + r() * 0.05})`;
      g.lineWidth = 0.6 + r() * 2;
      g.beginPath();
      const y = r() * 1024;
      g.moveTo(0, y);
      g.bezierCurveTo(
        300,
        y + (r() - 0.5) * 60,
        700,
        y + (r() - 0.5) * 60,
        1024,
        y + (r() - 0.5) * 40,
      );
      g.stroke();
    }
    g.strokeStyle = "rgba(120,90,60,0.22)";
    g.lineWidth = 2;
    g.strokeRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.lineWidth = 1;
    g.strokeRect(3, 3, 1018, 1018);
  });

const plasterTexture = () =>
  canvasTex(512, 512, (g) => {
    const r = rand(11);
    g.fillStyle = "#e7d9c4";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      const x = r() * 512;
      const y = r() * 512;
      const rad = 20 + r() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const tone = r() > 0.5 ? "255,250,240" : "190,160,130";
      gr.addColorStop(0, `rgba(${tone},${0.05 + r() * 0.06})`);
      gr.addColorStop(1, `rgba(${tone},0)`);
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  });

const glowTexture = (tint: string) =>
  canvasTex(8, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#fffaf0");
    gr.addColorStop(0.45, "#fff0dc");
    gr.addColorStop(1, tint);
    g.fillStyle = gr;
    g.fillRect(0, 0, 8, 256);
  });

const archShape = (w: number, h: number) => {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, h - r);
  s.absarc(0, h - r, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  return s;
};

function makeNiche(w: number, h: number, tint: string, frameMat: THREE.Material) {
  const g = new THREE.Group();
  const outer = archShape(w + 0.8, h + 0.4);
  outer.holes.push(new THREE.Path(archShape(w, h).getPoints(28)));
  const frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outer, { depth: 0.3, bevelEnabled: false, curveSegments: 28 }),
    frameMat,
  );
  g.add(frame);
  const inner = new THREE.ShapeGeometry(archShape(w, h), 28);
  const pos = inner.attributes["position"]!;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / w + 0.5;
    uv[i * 2 + 1] = pos.getY(i) / h;
  }
  inner.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const glow = new THREE.Mesh(
    inner,
    new THREE.MeshBasicMaterial({ map: glowTexture(tint), toneMapped: false, fog: false }),
  );
  glow.position.z = 0.03;
  g.add(glow);
  return g;
}

function ribbon(
  path: THREE.Curve<THREE.Vector3>,
  len: number,
  steps: number,
  off0: number,
  y0: number,
  off1: number,
  y1: number,
  tile: number,
) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const span = Math.hypot(off1 - off0, y1 - y0);
  for (let k = 0; k <= steps; k++) {
    const u = k / steps;
    const p = path.getPointAt(u);
    const t = path.getTangentAt(u);
    const nx = -t.z;
    const nz = t.x;
    pos.push(p.x + nx * off0, y0, p.z + nz * off0, p.x + nx * off1, y1, p.z + nz * off1);
    uv.push((u * len) / tile, 0, (u * len) / tile, span / tile);
    if (k < steps) {
      const a = k * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

interface Station {
  cc: THREE.Vector3; // middle of the display
  cam: THREE.Vector3; // where the camera stands to look at it
  v: THREE.Vector3; // looking direction
  r: THREE.Vector3; // camera's right
  side: number;
}

interface Piece {
  spec: ProductSpec;
  mesh: THREE.Mesh;
  halo: THREE.Mesh;
  shadow: THREE.Mesh;
  plinth: THREE.Mesh;
  cap: THREE.Mesh;
  h: number;
  w: number;
  mask: Uint8ClampedArray;
  hov: number;
  top: number;
}

export async function createShowroom(o: ShowroomOptions): Promise<Showroom> {
  const { canvas, stage, low } = o;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !low,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setClearColor(0xeadfce);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xe9ddca, 16, 46);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 90);

  // light from a real photo studio: it lights the room and is what the glass and the floor reflect
  const pmrem = new THREE.PMREMGenerator(renderer);
  const hdr = await new RGBELoader().loadAsync(o.hdr);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  scene.environmentIntensity = 0.55;
  hdr.dispose();
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xfff3e2, 0xcdb393, 0.42));

  // ---- the hall: one long curved room that the camera walks down ----
  const path = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-1, 0, 20),
      new THREE.Vector3(2.5, 0, 10),
      new THREE.Vector3(-2.5, 0, -1),
      new THREE.Vector3(2.5, 0, -12),
      new THREE.Vector3(-2.5, 0, -23),
      new THREE.Vector3(2, 0, -34),
      new THREE.Vector3(0, 0, -46),
      new THREE.Vector3(0, 0, -52),
    ],
    false,
    "centripetal",
  );
  const L = path.getLength();
  const at = (d: number) => path.getPointAt(clamp(d / L));
  const tan = (d: number) => path.getTangentAt(clamp(d / L));

  const floorTex = floorTexture();
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.anisotropy = 8;
  const plasterTex = plasterTexture();
  plasterTex.wrapS = plasterTex.wrapT = THREE.RepeatWrapping;

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.3,
    metalness: 0,
    envMapIntensity: 0.9,
    side: THREE.DoubleSide,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: plasterTex,
    roughness: 0.92,
    envMapIntensity: 0.6,
    side: THREE.DoubleSide,
  });
  const ceilMat = new THREE.MeshStandardMaterial({
    color: 0xf6eee2,
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xdcc9ad,
    roughness: 0.6,
    envMapIntensity: 0.8,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xeee3d2,
    roughness: 0.42,
    envMapIntensity: 0.9,
  });
  const stoneTop = new THREE.MeshStandardMaterial({
    color: 0xfaf4ea,
    roughness: 0.25,
    envMapIntensity: 1.1,
  });
  const coveMat = new THREE.MeshBasicMaterial({
    color: 0xfff1d8,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide,
  });

  const hall = new THREE.Group();
  scene.add(hall);
  const STEPS = 150;
  hall.add(new THREE.Mesh(ribbon(path, L, STEPS, -HALL_W, 0, HALL_W, 0, 3.2), floorMat));
  hall.add(new THREE.Mesh(ribbon(path, L, STEPS, HALL_W, 0, HALL_W, HALL_H, 4), wallMat));
  hall.add(new THREE.Mesh(ribbon(path, L, STEPS, -HALL_W, 0, -HALL_W, HALL_H, 4), wallMat));
  hall.add(new THREE.Mesh(ribbon(path, L, STEPS, -HALL_W, HALL_H, HALL_W, HALL_H, 4), ceilMat));
  for (const s of [1, -1]) {
    // skirting and a glowing cove where wall meets ceiling
    hall.add(
      new THREE.Mesh(
        ribbon(path, L, STEPS, s * (HALL_W - 0.02), 0, s * (HALL_W - 0.02), 0.3, 4),
        trimMat,
      ),
    );
    hall.add(
      new THREE.Mesh(
        ribbon(
          path,
          L,
          STEPS,
          s * (HALL_W - 0.55),
          HALL_H - 0.01,
          s * (HALL_W - 0.05),
          HALL_H - 0.01,
          4,
        ),
        coveMat,
      ),
    );
  }
  hall.add(
    new THREE.Mesh(ribbon(path, L, STEPS, -0.18, HALL_H - 0.01, 0.18, HALL_H - 0.01, 4), coveMat),
  );

  // the wall that closes the hall, with one tall doorway of light
  const endP = at(L);
  const endT = tan(L);
  const endYaw = Math.atan2(-endT.x, -endT.z);
  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL_W * 2, HALL_H), wallMat);
  endWall.position.set(endP.x, HALL_H / 2, endP.z);
  endWall.rotation.y = endYaw;
  scene.add(endWall);
  const endNiche = makeNiche(3.6, 4.6, "#f6c9ad", trimMat);
  endNiche.position.set(endP.x - endT.x * 0.05, 0, endP.z - endT.z * 0.05);
  endNiche.rotation.y = endYaw;
  scene.add(endNiche);
  const startWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL_W * 2, HALL_H), wallMat);
  const startP = at(0);
  const startT = tan(0);
  startWall.position.set(startP.x, HALL_H / 2, startP.z);
  startWall.rotation.y = Math.atan2(startT.x, startT.z);
  scene.add(startWall);

  // rhythm on the walls: pilasters between the stations and a lit arch behind each one
  const sideOf = (j: number) => (j % 2 === 0 ? -1 : 1);
  const spots: THREE.SpotLight[] = [];
  const wallAt = (d: number, side: number) => {
    const p = at(d);
    const t = tan(d);
    const n = new THREE.Vector3(-t.z, 0, t.x);
    const wp = p.clone().addScaledVector(n, side * (HALL_W - 0.04));
    const yaw = Math.atan2(-side * n.x, -side * n.z);
    return { wp, yaw };
  };
  for (let d = 7; d < L - 3; d += 5) {
    for (const side of [1, -1]) {
      const { wp, yaw } = wallAt(d, side);
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.6, HALL_H, 0.34), trimMat);
      pil.position.set(wp.x, HALL_H / 2, wp.z);
      pil.rotation.y = yaw;
      hall.add(pil);
    }
  }
  STATION_DIST.forEach((d, j) => {
    const { wp, yaw } = wallAt(d, sideOf(j));
    const niche = makeNiche(3.4, 4.3, TINTS[j]!, trimMat);
    niche.position.set(wp.x, 0, wp.z);
    niche.rotation.y = yaw;
    scene.add(niche);
  });

  // ---- the five stations ----
  let portrait = false;
  const stations: Station[] = [];
  const buildStations = () => {
    stations.length = 0;
    STATION_DIST.forEach((d, j) => {
      const side = sideOf(j);
      const t = tan(d);
      const n = new THREE.Vector3(-t.z, 0, t.x);
      const cc = at(d)
        .clone()
        .addScaledVector(n, side * SIDE);
      const back = portrait ? 3.5 : 4.1;
      const cam = at(d - back)
        .clone()
        .addScaledVector(n, -side * 0.9);
      cam.y = 1.5;
      const v = new THREE.Vector3(cc.x - cam.x, 0, cc.z - cam.z).normalize();
      const r = new THREE.Vector3(-v.z, 0, v.x);
      stations.push({ cc, cam, v, r, side });
    });
  };
  buildStations();

  // ---- the products ----
  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = src;
    });
  const imgs = await Promise.all(o.products.map((p) => loadImg(p.img)));

  const shadowTex = radialTex("rgba(40,24,12,0.5)", "rgba(40,24,12,0)");
  const haloTex = radialTex("rgba(255,226,180,0.95)", "rgba(255,226,180,0)");
  const geo = new THREE.PlaneGeometry(1, 1);
  const pieces: Piece[] = o.products.map((spec, i) => {
    const im = imgs[i]!;
    const tex = new THREE.Texture(im);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    const mc = document.createElement("canvas");
    mc.width = mc.height = 48;
    const mg = mc.getContext("2d")!;
    mg.drawImage(im, 0, 0, 48, 48);
    const mask = new Uint8ClampedArray(48 * 48);
    const data = mg.getImageData(0, 0, 48, 48).data;
    // glass is nearly clear, so a piece counts as hit anywhere between its left and right edge on each row
    for (let y = 0; y < 48; y++) {
      let a = -1;
      let b = -1;
      for (let x = 0; x < 48; x++) {
        if (data[(y * 48 + x) * 4 + 3]! > 12) {
          if (a < 0) a = x;
          b = x;
        }
      }
      if (a >= 0) for (let x = a; x <= b; x++) mask[y * 48 + x] = 255;
    }

    const sz = SIZE[spec.kind];
    const h = sz.h;
    const w = h * (im.width / im.height);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      fog: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set(w, h, 1);
    mesh.renderOrder = 4;
    scene.add(mesh);

    const halo = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        fog: false,
        opacity: 0,
      }),
    );
    halo.renderOrder = 3;
    scene.add(halo);

    const shadow = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        fog: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.renderOrder = 2;
    scene.add(shadow);

    const plinth =
      spec.kind === "rect"
        ? new THREE.Mesh(new THREE.BoxGeometry(sz.w, sz.ph, sz.d), stoneMat)
        : new THREE.Mesh(new THREE.CylinderGeometry(sz.r, sz.r * 1.08, sz.ph, 64), stoneMat);
    scene.add(plinth);
    const cap =
      spec.kind === "rect"
        ? new THREE.Mesh(new THREE.BoxGeometry(sz.w + 0.04, 0.03, sz.d + 0.04), stoneTop)
        : new THREE.Mesh(new THREE.CylinderGeometry(sz.r + 0.02, sz.r + 0.02, 0.03, 64), stoneTop);
    scene.add(cap);

    return { spec, mesh, halo, shadow, plinth, cap, h, w, mask, hov: 0, top: sz.ph + 0.03 };
  });

  // soft pools of light on the floor in front of each display
  const poolTex = radialTex("rgba(255,240,214,0.3)", "rgba(255,240,214,0)");
  const pools: THREE.Mesh[] = STATION_DIST.map(() => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: poolTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    m.scale.set(6.4, 6.4, 1);
    scene.add(m);
    return m;
  });

  const placeAll = () => {
    const spread = portrait ? 0.56 : 1;
    pieces.forEach((p, i) => {
      const j = p.spec.set;
      const st = stations[j]!;
      const flip = j % 2 === 0 ? 1 : -1;
      const k = p.spec.kind;
      const lateral = k === "bag" ? 0 : (k === "round" ? -1 : 1) * flip * 1.22 * spread;
      const depth = k === "bag" ? 0.45 : k === "round" ? -0.35 : -0.2;
      const x = st.cc.x + st.r.x * lateral + st.v.x * depth;
      const z = st.cc.z + st.r.z * lateral + st.v.z * depth;
      const sz = SIZE[k];
      p.plinth.position.set(x, sz.ph / 2, z);
      p.cap.position.set(x, sz.ph + 0.015, z);
      const yaw = Math.atan2(-st.v.x, -st.v.z);
      p.plinth.rotation.y = yaw;
      p.cap.rotation.y = yaw;
      p.mesh.position.set(x, p.top + p.h / 2 - 0.02, z);
      p.shadow.position.set(x, 0.006, z);
      const sw = k === "rect" ? 2.1 : 1.6;
      p.shadow.scale.set(sw, sw, 1);
      p.halo.position.set(x, p.mesh.position.y, z);
      p.halo.scale.set(p.w * 2.1, p.h * 1.9, 1);
      void i;
    });
    pools.forEach((m, j) => {
      const st = stations[j]!;
      m.position.set(st.cc.x, 0.008, st.cc.z);
    });
    // a spotlight above each display
    spots.forEach((s) => scene.remove(s));
    spots.length = 0;
    stations.forEach((st, j) => {
      const s = new THREE.SpotLight(
        new THREE.Color(TINTS[j]!).lerp(new THREE.Color(0xfff2dc), 0.7),
        160,
        16,
        0.62,
        0.85,
        1.6,
      );
      s.position.set(st.cc.x - st.v.x * 1.5, HALL_H - 0.4, st.cc.z - st.v.z * 1.5);
      s.target.position.set(st.cc.x, 0.8, st.cc.z);
      scene.add(s, s.target);
      spots.push(s);
    });
  };
  placeAll();

  // ---- dust in the light and a few petals falling ----
  const nDust = low ? 90 : 260;
  const dust = new Float32Array(nDust * 3);
  const dseed = rand(3);
  for (let i = 0; i < nDust; i++) {
    const p = at(dseed() * L);
    dust[i * 3] = p.x + (dseed() - 0.5) * 9;
    dust[i * 3 + 1] = dseed() * 5;
    dust[i * 3 + 2] = p.z + (dseed() - 0.5) * 3;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dustPts = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.035,
      color: 0xfff1d6,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      fog: false,
    }),
  );
  scene.add(dustPts);

  const petalImg = await loadImg(o.petal);
  const petalTex = new THREE.Texture(petalImg);
  petalTex.colorSpace = THREE.SRGBColorSpace;
  petalTex.needsUpdate = true;
  const nPetal = o.reduce ? 0 : low ? 8 : 20;
  const petals = new Float32Array(nPetal * 3);
  const pseed = rand(19);
  const petalBase: number[] = [];
  for (let i = 0; i < nPetal; i++) {
    const st = stations[i % stations.length]!;
    petalBase.push(i);
    petals[i * 3] = st.cc.x + (pseed() - 0.5) * 4;
    petals[i * 3 + 1] = pseed() * 4;
    petals[i * 3 + 2] = st.cc.z + (pseed() - 0.5) * 4;
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute("position", new THREE.BufferAttribute(petals, 3));
  const petalPts = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({
      map: petalTex,
      size: 0.32,
      transparent: true,
      alphaTest: 0.04,
      depthWrite: false,
      sizeAttenuation: true,
      opacity: 0.92,
      fog: false,
    }),
  );
  scene.add(petalPts);

  // ---- camera poses ----
  const K = stations.length + 2;
  let posCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3()]);
  let tgtCurve = posCurve;
  const buildCurves = () => {
    const ps: THREE.Vector3[] = [];
    const ts: THREE.Vector3[] = [];
    const ip = at(3).clone();
    ip.y = 1.75;
    ps.push(ip);
    const it = at(20).clone();
    it.y = 1.7;
    ts.push(it);
    for (const st of stations) {
      ps.push(st.cam.clone());
      ts.push(new THREE.Vector3(st.cc.x, 1.2, st.cc.z));
    }
    const op = at(L - 8.5).clone();
    op.y = 1.6;
    ps.push(op);
    ts.push(new THREE.Vector3(endP.x, 2.1, endP.z));
    posCurve = new THREE.CatmullRomCurve3(ps, false, "catmullrom", 0.5);
    tgtCurve = new THREE.CatmullRomCurve3(ts, false, "catmullrom", 0.5);
  };
  buildCurves();

  const camS = (q: number) => {
    const n = K - 1;
    const qq = clamp(q / 0.94);
    if (qq >= 1) return n;
    const r = qq * n;
    const i = Math.min(n - 1, Math.floor(r));
    const p = r - i;
    return i + 0.06 * clamp(p / 0.5) + 0.94 * smooth((p - 0.5) / 0.5);
  };

  // ---- sizing ----
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const p = w < h * 0.95;
    camera.fov = p ? 62 : 46;
    camera.updateProjectionMatrix();
    if (p !== portrait) {
      portrait = p;
      buildStations();
      placeAll();
      buildCurves();
    }
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  // ---- pointer ----
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  let hovered = -1;
  let focus = -1;
  let fo = 0;
  let down: { x: number; y: number } | null = null;
  const mouse = { x: 0, y: 0, on: false };

  const hit = (cx: number, cy: number) => {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(
      pieces.map((p) => p.mesh),
      false,
    );
    for (const h of hits) {
      const idx = pieces.findIndex((p) => p.mesh === h.object);
      const uv = h.uv;
      if (idx < 0 || !uv) continue;
      const mx = Math.min(47, Math.floor(uv.x * 48));
      const my = Math.min(47, Math.floor((1 - uv.y) * 48));
      if (pieces[idx]!.mask[my * 48 + mx]! > 40) return idx;
    }
    return -1;
  };
  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    mouse.on = e.pointerType === "mouse";
    if (e.pointerType !== "mouse" || focus >= 0) return;
    const h = hit(e.clientX, e.clientY);
    if (h !== hovered) {
      hovered = h;
      canvas.style.cursor = h >= 0 ? "pointer" : "";
      o.onHover(h >= 0 ? h : null);
    }
  };
  const onLeave = () => {
    mouse.on = false;
    if (hovered !== -1) {
      hovered = -1;
      canvas.style.cursor = "";
      o.onHover(null);
    }
  };
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > 8 || focus >= 0) return;
    const h = hit(e.clientX, e.clientY);
    if (h >= 0) o.onPick(h);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);

  // ---- the loop ----
  let q = o.getScroll();
  let visible = true;
  let raf = 0;
  let last = performance.now();
  const io = new IntersectionObserver(
    ([e]) => {
      visible = !!e?.isIntersecting;
      last = performance.now();
    },
    { rootMargin: "20% 0px" },
  );
  io.observe(stage);

  const pa = new THREE.Vector3();
  const ta = new THREE.Vector3();
  const pb = new THREE.Vector3();
  const tb = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const tmp = new THREE.Vector3();
  const sway = new THREE.Vector3();

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(64, now - last);
    last = now;
    const t = o.reduce ? 0 : now / 1000;
    q += (o.getScroll() - q) * (o.reduce ? 1 : 1 - Math.exp(-dt / 110));
    fo += ((focus >= 0 ? 1 : 0) - fo) * (o.reduce ? 1 : 1 - Math.exp(-dt / 260));
    if (Math.abs(fo - (focus >= 0 ? 1 : 0)) < 0.0005) fo = focus >= 0 ? 1 : 0;

    const s = camS(q);
    const tt = clamp(s / (K - 1));
    posCurve.getPoint(tt, pa);
    tgtCurve.getPoint(tt, ta);

    if (fo > 0 && focus >= 0) {
      const p = pieces[focus]!;
      const st = stations[p.spec.set]!;
      const c = p.mesh.position;
      const dirH = tmp.set(st.cam.x - c.x, 0, st.cam.z - c.z).normalize();
      const vis = p.h / (portrait ? 0.34 : 0.58);
      const dist = vis / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      pb.copy(c).addScaledVector(dirH, dist);
      pb.y = c.y + 0.02;
      tb.copy(c);
      if (portrait) {
        tb.y -= vis * 0.27;
        pb.y -= vis * 0.27;
      } else {
        const right = sway.set(dirH.z, 0, -dirH.x); // camera looks along -dirH
        const shift = 0.17 * vis * camera.aspect;
        tb.addScaledVector(right, shift);
        pb.addScaledVector(right, shift);
      }
      const e = smooth(fo);
      pa.lerp(pb, e);
      ta.lerp(tb, e);
    }

    // a slow drift, and a little parallax when a mouse is about
    const idle = o.reduce ? 0 : 1;
    const look = tmp.copy(ta).sub(pa).normalize();
    const right = sway.crossVectors(look, up).normalize();
    const px = (mouse.on ? mouse.x : 0) * 0.28 * (1 - fo);
    const py = (mouse.on ? mouse.y : 0) * 0.1 * (1 - fo);
    pa.addScaledVector(right, px + Math.sin(t * 0.37) * 0.05 * idle);
    pa.y += py + Math.sin(t * 0.52) * 0.025 * idle;
    camera.position.copy(pa);
    camera.lookAt(ta);

    // flat pieces always turn to face the lens; stations out of view are dimmed so the one in front reads first
    const cx = camera.position.x;
    const cz = camera.position.z;
    pieces.forEach((p, i) => {
      const wStation = 1 - smooth(Math.abs(s - (p.spec.set + 1)) / 0.9);
      const isFocus = focus === i;
      const target = hovered === i || isFocus ? 1 : 0;
      p.hov += (target - p.hov) * (1 - Math.exp(-dt / 140));
      const yaw = Math.atan2(cx - p.mesh.position.x, cz - p.mesh.position.z);
      p.mesh.rotation.y = yaw;
      p.halo.rotation.y = yaw;
      const lift = p.hov * 0.035;
      p.mesh.position.y =
        p.top + p.h / 2 - 0.02 + lift + (o.reduce ? 0 : Math.sin(t * 1.1 + i) * 0.006);
      const sc = 1 + p.hov * 0.035;
      p.mesh.scale.set(p.w * sc, p.h * sc, 1);
      const dim = focus >= 0 && !isFocus ? 1 - 0.55 * fo : 1;
      const base = lerp(0.8, 1, wStation) * dim;
      (p.mesh.material as THREE.MeshBasicMaterial).color.setScalar(base + p.hov * 0.06);
      (p.halo.material as THREE.MeshBasicMaterial).opacity =
        (0.1 * wStation + p.hov * 0.55) * (focus >= 0 && !isFocus ? 1 - fo : 1);
      p.halo.position.copy(p.mesh.position);
      p.halo.position.x -= Math.sin(yaw) * 0.08;
      p.halo.position.z -= Math.cos(yaw) * 0.08;
      p.shadow.rotation.z = 0;
    });
    spots.forEach((sp, j) => {
      const w = 1 - smooth(Math.abs(s - (j + 1)) / 1.3);
      sp.intensity = 30 + 80 * w;
    });

    if (!o.reduce) {
      const dp = dustGeo.attributes["position"] as THREE.BufferAttribute;
      for (let i = 0; i < nDust; i++) {
        dp.setY(i, ((dust[i * 3 + 1]! + t * 0.035 * (1 + (i % 5) * 0.2)) % 5) as number);
        dp.setX(i, dust[i * 3]! + Math.sin(t * 0.2 + i) * 0.12);
      }
      dp.needsUpdate = true;
      const pp = petalGeo.attributes["position"] as THREE.BufferAttribute;
      for (let i = 0; i < nPetal; i++) {
        const fall = (petals[i * 3 + 1]! - t * (0.12 + (i % 4) * 0.03)) % 4.2;
        pp.setY(i, fall < 0 ? fall + 4.2 : fall);
        pp.setX(i, petals[i * 3]! + Math.sin(t * 0.6 + i * 1.7) * 0.35);
        pp.setZ(i, petals[i * 3 + 2]! + Math.cos(t * 0.5 + i) * 0.25);
      }
      pp.needsUpdate = true;
    }

    o.onFrame({ s, fo });
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    setFocus(i) {
      focus = i === null ? -1 : i;
      if (focus >= 0) {
        hovered = -1;
        canvas.style.cursor = "";
        o.onHover(null);
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
          (x as THREE.MeshBasicMaterial).map?.dispose?.();
          x.dispose();
        });
      });
      renderer.dispose();
    },
  };
}
