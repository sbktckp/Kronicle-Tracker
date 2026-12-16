"use client";
import { useEffect, useRef, useState } from "react";

const STATIONS = [
  { tag: "Exhibit A", title: "Speak. Clash. Convince.", text: "Scroll to walk the investigation. Tap anything." },
  { tag: "File 01 · Flagship", title: "Pratijja", text: "Where words become weapons and minds make history." },
  { tag: "File 02 · Oratory", title: "Founder's Cup", text: "Grab the mic. Leave a lasting impression." },
  { tag: "File 03 · Pre-Worlds", title: "East India Pre-Worlds", text: "The warm-up before Worlds." },
  { tag: "Verdict", title: "Your move.", text: "Four files opened. The fifth one is yours." },
];
const GAP = 16;

export default function Scene() {
  const section = useRef<HTMLElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const [station, setStation] = useState(0);
  const [flat, setFlat] = useState(false);

  // Scroll position drives both the captions and the camera.
  const progress = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const r = section.current!.getBoundingClientRect();
      progress.current = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      setStation(Math.round(progress.current * (STATIONS.length - 1)));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import("three");
      const logo = new Image();
      logo.src = "/logo.jpg";
      await Promise.all([logo.decode().catch(() => {}), document.fonts.ready]);
      if (cancelled || !mount.current) return;

      const host = mount.current;
      const small = innerWidth < 700;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "high-performance" });
      } catch {
        return setFlat(true);
      }
      renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x140b07, 12, 34);
      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
      scene.add(new THREE.AmbientLight(0xffe7c2, 1.5));
      const key = new THREE.DirectionalLight(0xfff1d6, 1.8);
      key.position.set(4, 6, 8);
      scene.add(key);
      const lamp = new THREE.PointLight(0xff5a36, 40, 18);
      scene.add(lamp);

      const css = getComputedStyle(document.documentElement);
      const face = (name: string) => css.getPropertyValue(name).trim() || "serif";
      const stamp = face("--font-stamp-face");
      const type = face("--font-type-face");
      const disposables: { dispose(): void }[] = [];
      const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

      function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
        const el = document.createElement("canvas");
        el.width = w; el.height = h;
        draw(el.getContext("2d")!);
        const t = keep(new THREE.CanvasTexture(el));
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      }
      const card = (title: string, sub: string, bg: string, fg: string) => texture(640, 800, (c) => {
        c.fillStyle = bg; c.fillRect(0, 0, 640, 800);
        for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(80,50,20,${Math.random() * 0.15})`; c.fillRect(Math.random() * 640, Math.random() * 800, 3, 3); }
        c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(30, 30, 580, 740);
        c.fillStyle = fg; c.textAlign = "center";
        c.font = `36px ${type}`; c.fillText("KRONICLE CASE FILE", 320, 120);
        c.font = `104px ${stamp}`;
        const words = title.split(" ");
        words.forEach((word, i) => c.fillText(word, 320, 400 - (words.length - 1) * 55 + i * 115, 540));
        c.font = `34px ${type}`; c.fillText(sub, 320, 690, 540);
      });

      const clickable: InstanceType<typeof THREE.Mesh>[] = [];
      function evidence(map: InstanceType<typeof THREE.CanvasTexture>, x: number, y: number, z: number, w = 2.8, h = 3.5) {
        const mesh = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, 0.06)), keep(new THREE.MeshStandardMaterial({ map, roughness: 0.85 })));
        mesh.position.set(x, y, z);
        mesh.userData = { y, spin: 0, phase: Math.random() * 7 };
        const pin = new THREE.Mesh(keep(new THREE.SphereGeometry(0.11, 16, 12)), keep(new THREE.MeshStandardMaterial({ color: 0x9b1111, roughness: 0.25 })));
        pin.position.set(0, h / 2 - 0.15, 0.12);
        mesh.add(pin);
        scene.add(mesh);
        clickable.push(mesh);
        return mesh;
      }

      const photo = texture(640, 760, (c) => {
        c.fillStyle = "#fbf6e8"; c.fillRect(0, 0, 640, 760);
        c.drawImage(logo, 30, 30, 580, 580);
        c.fillStyle = "#1a120c"; c.textAlign = "center"; c.font = `40px ${type}`; c.fillText("per virtutem veritas", 320, 690);
      });
      const side = small ? 0.9 : 3;
      const drop = small ? 1.1 : 0;
      const cards = [
        evidence(photo, side, drop * 0.6, 0, 2.7, 3.2),
        evidence(card("PRATIJJA", "v21 · 21-22 March 2026", "#f8f0da", "#7d0d0d"), -side * 0.8, drop, -GAP),
        evidence(card("FOUNDER'S CUP", "two days of rhetoric", "#1a120c", "#e3a11f"), side * 0.8, drop, -GAP * 2),
        evidence(card("EAST INDIA PRE-WORLDS", "British Parliamentary", "#f3e8cc", "#1d2b6b"), -side * 0.8, drop, -GAP * 3),
        evidence(card("VIVAAD", "four editions in", "#e3a11f", "#1a120c"), -side, drop + 0.5, -GAP * 4 - 1, 2.2, 2.8),
        evidence(card("YOUR FILE", "not yet opened", "#f8f0da", "#1a120c"), side, drop, -GAP * 4, 2.6, 3.3),
      ];

      // Red string from pin to pin.
      const red = keep(new THREE.MeshStandardMaterial({ color: 0xa31212, emissive: 0x3a0000 }));
      for (let i = 0; i < cards.length - 1; i++) {
        const a = cards[i].position.clone().add(new THREE.Vector3(0, 1.4, 0));
        const b = cards[i + 1].position.clone().add(new THREE.Vector3(0, 1.3, 0));
        const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(i % 2 ? 2.5 : -2.5, -1.8, 0));
        scene.add(new THREE.Mesh(keep(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 48, 0.022, 6)), red));
      }

      // A studio microphone, after the one in the logo.
      const mic = new THREE.Group();
      const steel = keep(new THREE.MeshStandardMaterial({ color: 0xd9d4c8, metalness: 0.85, roughness: 0.3 }));
      const head = new THREE.Mesh(keep(new THREE.CapsuleGeometry(0.55, 0.55, 8, 20)), keep(new THREE.MeshStandardMaterial({ color: 0xe8e2d2, metalness: 0.9, roughness: 0.35, wireframe: true })));
      head.position.y = 0.8;
      const core = new THREE.Mesh(keep(new THREE.CapsuleGeometry(0.47, 0.5, 8, 20)), keep(new THREE.MeshStandardMaterial({ color: 0x2a211b, metalness: 0.6, roughness: 0.5 })));
      core.position.y = 0.8;
      const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(0.6, 0.07, 12, 32)), steel);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.55;
      const stem = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.16, 0.22, 1.5, 20)), steel);
      stem.position.y = -0.55;
      mic.add(head, core, ring, stem);
      mic.position.set(small ? -1.2 : -0.4, small ? -2 : -1.4, small ? 0.5 : 1);
      mic.rotation.z = -0.35;
      scene.add(mic);

      // Drifting paper scraps that move away from the pointer.
      const count = small ? 110 : 320;
      const scrap = texture(128, 160, (c) => {
        c.fillStyle = "#efe3c4"; c.fillRect(0, 0, 128, 160);
        c.fillStyle = "#3b2b1c";
        for (let y = 18; y < 150; y += 13) c.fillRect(14, y, 60 + Math.random() * 44, 3);
      });
      const papers = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(0.34, 0.44)), keep(new THREE.MeshStandardMaterial({ map: scrap, side: THREE.DoubleSide })), count);
      const bits = Array.from({ length: count }, () => ({
        p: new THREE.Vector3((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 14, 6 - Math.random() * (GAP * 4 + 14)),
        v: new THREE.Vector3(), r: Math.random() * 6, s: 0.5 + Math.random(),
      }));
      scene.add(papers);

      const dummy = new THREE.Object3D();
      const pointer = new THREE.Vector2();
      const ray = new THREE.Raycaster();
      const aim = (e: PointerEvent) => {
        const r = renderer.domElement.getBoundingClientRect();
        pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      };
      const tap = (e: PointerEvent) => {
        aim(e);
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects(clickable, false)[0];
        if (hit) hit.object.userData.spin += Math.PI * 2;
        for (const b of bits) {
          const away = b.p.clone().sub(ray.ray.origin);
          const off = away.sub(ray.ray.direction.clone().multiplyScalar(away.dot(ray.ray.direction)));
          const d = off.length();
          if (d < 3.5) b.v.add(off.normalize().multiplyScalar((3.5 - d) * 0.09));
        }
        navigator.vibrate?.(12);
      };
      renderer.domElement.addEventListener("pointermove", aim);
      renderer.domElement.addEventListener("pointerdown", tap);

      const resize = () => {
        const w = host.clientWidth, h = host.clientHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.fov = w < h ? 64 : 48;
        camera.updateProjectionMatrix();
      };
      const sizes = new ResizeObserver(resize);
      sizes.observe(host);
      resize();

      let z = 8.5;
      let visible = true;
      const watcher = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      watcher.observe(host);
      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        if (!visible) return;
        const t = still ? 0 : clock.getElapsedTime();
        z += (8.5 - progress.current * GAP * 4 - z) * 0.08;
        camera.position.x += (pointer.x * 0.9 - camera.position.x) * 0.04;
        camera.position.y += (pointer.y * 0.6 - camera.position.y) * 0.04;
        camera.position.z = z;
        camera.lookAt(camera.position.x * 0.4, 0, z - 8);
        lamp.position.set(pointer.x * 5, pointer.y * 4, z - 5);
        for (const m of cards) {
          m.position.y = m.userData.y + Math.sin(t * 1.1 + m.userData.phase) * 0.12;
          m.userData.spin *= 0.93;
          m.rotation.set(Math.sin(t * 0.7 + m.userData.phase) * 0.04, m.userData.spin + pointer.x * 0.22 + Math.sin(t * 0.5 + m.userData.phase) * 0.1, Math.sin(t * 0.6 + m.userData.phase) * 0.04);
        }
        mic.rotation.y = t * 0.6;
        bits.forEach((b, i) => {
          b.p.add(b.v);
          b.v.multiplyScalar(0.95);
          if (!still) { b.p.y -= 0.004 * b.s; if (b.p.y < -7) b.p.y = 7; }
          dummy.position.copy(b.p);
          dummy.rotation.set(t * 0.4 * b.s + b.r, t * 0.3 + b.r, b.r);
          dummy.updateMatrix();
          papers.setMatrixAt(i, dummy.matrix);
        });
        papers.instanceMatrix.needsUpdate = true;
        renderer.render(scene, camera);
      });

      cleanup = () => {
        renderer.setAnimationLoop(null);
        sizes.disconnect();
        watcher.disconnect();
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => setFlat(true));
    return () => { cancelled = true; cleanup(); };
  }, []);

  const s = STATIONS[station];
  return (
    <section ref={section} className="relative h-[520vh] bg-[#140b07]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={mount} className="absolute inset-0 [&>canvas]:touch-pan-y" />
        {flat && <img src="/logo.jpg" alt="Kronicle" className="photo absolute left-1/2 top-1/4 w-64 -translate-x-1/2" />}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#140b07] via-[#140b07cc] to-transparent px-5 pb-8 pt-24 text-note md:px-16">
          <div key={station} className="slam-soft max-w-xl">
            <p className="label text-mustard">{s.tag}</p>
            <h1 className="font-display text-[11vw] uppercase leading-none md:text-7xl">{s.title}</h1>
            <p className="mt-2">{s.text}</p>
            {station === STATIONS.length - 1 && <a href="/login" className="btn pointer-events-auto mt-4">Join the case</a>}
          </div>
          <div className="mt-5 flex gap-2" aria-hidden>
            {STATIONS.map((x, i) => <span key={x.tag} className={`h-1.5 flex-1 transition-colors ${i <= station ? "bg-mustard" : "bg-note/25"}`} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
