import { useEffect, useRef, useState } from "react";
import { CARD_DESIGNS, FLOWERS, SIGNATURES } from "@/lib/catalog";

export function BloomScene() {
  const mount = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let cancelled = false;
    let dispose = () => {};
    void import("three").then((T) => {
      if (cancelled) return;
      let renderer: InstanceType<typeof T.WebGLRenderer>;
      try {
        renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
      renderer.setClearAlpha(0);
      renderer.outputColorSpace = T.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(36, 1, 0.1, 60);
      const root = new T.Group();
      scene.add(root);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const sampler = document.createElement("canvas");
      sampler.width = sampler.height = 1;
      const ctx = sampler.getContext("2d");
      const css = getComputedStyle(document.documentElement);
      const color = (name: string) => {
        if (!ctx) return new T.Color();
        ctx.fillStyle = css.getPropertyValue(name).trim();
        ctx.fillRect(0, 0, 1, 1);
        const p = ctx.getImageData(0, 0, 1, 1).data;
        return new T.Color(`rgb(${p[0]},${p[1]},${p[2]})`);
      };
      const burgundy = color("--burgundy");
      const ivory = color("--card");
      const dusty = color("--dusty-soft");
      const olive = color("--olive");
      scene.add(new T.HemisphereLight(ivory, dusty, 1.8));
      const key = new T.DirectionalLight(ivory, 2.5);
      key.position.set(2, 5, 6);
      scene.add(key);
      const edgeMaterial = new T.LineBasicMaterial({
        color: burgundy,
        transparent: true,
        opacity: 0.24,
      });
      const glass = new T.MeshPhysicalMaterial({
        color: ivory,
        transparent: true,
        opacity: 0.22,
        roughness: 0.12,
        metalness: 0.18,
        side: T.DoubleSide,
        depthWrite: false,
      });
      const loader = new T.TextureLoader();
      const textures: InstanceType<typeof T.Texture>[] = [];
      const frames: InstanceType<typeof T.Group>[] = [];
      const sources = [
        CARD_DESIGNS["velvet-letter"].image,
        SIGNATURES["ivory-muse"].images.round,
        FLOWERS.hydrangea.images.round,
      ];
      sources.forEach((url, i) => {
        const group = new T.Group();
        const middle = i === 1;
        const w = middle ? 2.55 : 1.95;
        const h = middle ? 3.3 : 2.55;
        const geometry = new T.BoxGeometry(w + 0.18, h + 0.18, 0.13);
        group.add(new T.Mesh(geometry, glass));
        group.add(new T.LineSegments(new T.EdgesGeometry(geometry), edgeMaterial));
        const texture = loader.load(url, (map) => {
          if (cancelled) return;
          map.colorSpace = T.SRGBColorSpace;
          const image = map.image as { width: number; height: number };
          const ratio = image.width / image.height;
          const pw = Math.min(w, h * ratio);
          const ph = pw / ratio;
          const portrait = new T.Mesh(
            new T.PlaneGeometry(pw, ph),
            new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
          );
          portrait.position.z = 0.08;
          group.add(portrait);
          renderer.render(scene, camera);
          if (middle) setLoaded(true);
        });
        textures.push(texture);
        group.position.set((i - 1) * 2.65, middle ? 0.1 : -0.28, middle ? 0.65 : -0.8);
        group.rotation.y = middle ? -0.05 : i === 0 ? 0.24 : -0.24;
        root.add(group);
        frames.push(group);
        const pedestal = new T.Mesh(
          new T.CylinderGeometry(w * 0.6, w * 0.64, 0.22, 64),
          new T.MeshStandardMaterial({
            color: i === 0 ? dusty : ivory,
            roughness: 0.35,
            metalness: 0.08,
          }),
        );
        pedestal.position.set(group.position.x, -2.08, group.position.z);
        root.add(pedestal);
      });
      // An actual spatial glass arch, rather than a flat decorative illustration.
      const arch = new T.Mesh(
        new T.TorusGeometry(3.65, 0.035, 12, 96, Math.PI),
        new T.MeshStandardMaterial({
          color: olive,
          metalness: 0.65,
          roughness: 0.25,
          transparent: true,
          opacity: 0.45,
        }),
      );
      arch.position.set(0, -1.75, -1.7);
      root.add(arch);
      let pointerX = 0,
        pointerY = 0,
        raf = 0,
        visible = true;
      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.position.set(0, 0.8, width < 600 ? 16 : 10.5);
        camera.lookAt(0, -0.15, 0);
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(el);
      const io = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? false;
      });
      io.observe(el);
      const move = (event: PointerEvent) => {
        if (reduced || event.pointerType === "touch") return;
        pointerX = event.clientX / window.innerWidth - 0.5;
        pointerY = event.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("pointermove", move, { passive: true });
      const animate = (time: number) => {
        if (cancelled) return;
        raf = requestAnimationFrame(animate);
        if (!visible || document.hidden) return;
        if (!reduced) {
          root.rotation.y += (pointerX * 0.16 - root.rotation.y) * 0.035;
          root.rotation.x += (pointerY * 0.05 - root.rotation.x) * 0.035;
          frames.forEach((group, i) => {
            group.position.y = (i === 1 ? 0.1 : -0.28) + Math.sin(time * 0.0006 + i * 1.4) * 0.075;
          });
          root.position.z = Math.min(
            0.65,
            Math.max(0, -el.getBoundingClientRect().top / window.innerHeight) * 0.8,
          );
        }
        renderer.render(scene, camera);
      };
      resize();
      raf = requestAnimationFrame(animate);
      dispose = () => {
        cancelAnimationFrame(raf);
        observer.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", move);
        scene.traverse((object) => {
          if (object instanceof T.Mesh || object instanceof T.LineSegments) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
        textures.forEach((texture) => texture.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    });
    return () => {
      cancelled = true;
      dispose();
    };
  }, []);
  return (
    <div
      className="bloom-scene"
      ref={mount}
      role="img"
      aria-label="Ba sản phẩm MADE TO BLOOM trong không gian trưng bày 3D"
      data-loaded={loaded}
    >
      {!loaded && (
        <div className="scene-fallback">
          <img
            src={SIGNATURES["ivory-muse"].images.round}
            alt="Hoa trong hộp mica tròn, mẫu PEACH GLOW"
          />
        </div>
      )}
    </div>
  );
}
