import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * A rotating "neural network" globe: nodes on a sphere, linked to their nearest
 * neighbours, with travelling signal pulses. Reacts to the pointer and scroll.
 * Pauses when off-screen or the tab is hidden; disposes everything on unmount.
 */
export default function NeuralGlobe({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // no WebGL: CSS glow behind it remains
    }
    const small = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 7.2;

    const group = new THREE.Group();
    group.rotation.z = 0.35;
    scene.add(group);

    // --- nodes (fibonacci sphere) ---
    const N = small ? 520 : 900;
    const R = 2.2;
    const pts: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const jitter = 1 + (Math.random() - 0.5) * 0.06;
      pts.push(new THREE.Vector3(Math.cos(th) * r * R * jitter, y * R * jitter, Math.sin(th) * r * R * jitter));
    }
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const red = new THREE.Color("#ff3038");
    const white = new THREE.Color("#f5f2ee");
    pts.forEach((p, i) => {
      pos.set([p.x, p.y, p.z], i * 3);
      const c = Math.random() < 0.22 ? red : white;
      col.set([c.r, c.g, c.b], i * 3);
    });
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    nodeGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const dot = makeDotTexture();
    const nodeMat = new THREE.PointsMaterial({ size: small ? 0.07 : 0.06, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95 });
    group.add(new THREE.Points(nodeGeo, nodeMat));

    // --- links to nearest neighbours ---
    const links: number[] = [];
    const pairs: [number, number][] = [];
    for (let i = 0; i < N; i++) {
      const d = pts.map((p, j) => [j, p.distanceToSquared(pts[i])] as const).filter(([j]) => j > i).sort((a, b) => a[1] - b[1]).slice(0, 2);
      for (const [j, dist] of d) {
        if (dist > 0.12) continue;
        links.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        pairs.push([i, j]);
      }
    }
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(links, 3));
    const linkMat = new THREE.LineBasicMaterial({ color: 0xff3038, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false });
    group.add(new THREE.LineSegments(linkGeo, linkMat));

    // --- signal pulses travelling along links ---
    const P = small ? 40 : 80;
    const pulsePos = new Float32Array(P * 3);
    const pulses = Array.from({ length: P }, () => ({ pair: pairs[(Math.random() * pairs.length) | 0], t: Math.random(), speed: 0.4 + Math.random() * 0.9 }));
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
    const pulseMat = new THREE.PointsMaterial({ size: 0.13, map: dot, color: 0xff5a60, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    group.add(new THREE.Points(pulseGeo, pulseMat));

    // --- orbit rings ---
    const ringMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08 });
    const rings: THREE.Line[] = [];
    [3.0, 3.45].forEach((rr, k) => {
      const curve = new THREE.EllipseCurve(0, 0, rr, rr * 0.32, 0, Math.PI * 2);
      const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(160));
      const ring = new THREE.Line(g, ringMat);
      ring.rotation.x = Math.PI / 2.3 + k * 0.25;
      ring.rotation.y = k * 0.6;
      scene.add(ring);
      rings.push(ring);
    });

    // --- sizing ---
    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // --- interaction ---
    const target = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.6;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      group.rotation.y += dt * 0.12;
      group.rotation.x += (target.y - group.rotation.x) * 0.04;
      group.position.x += (target.x * 0.6 - group.position.x) * 0.04;
      const s = 1 + Math.sin(t * 0.8) * 0.012;
      group.scale.setScalar(s);
      rings.forEach((r, k) => (r.rotation.z += dt * (k ? -0.05 : 0.08)));
      for (let i = 0; i < P; i++) {
        const p = pulses[i];
        p.t += dt * p.speed;
        if (p.t > 1) {
          p.t = 0;
          p.pair = pairs[(Math.random() * pairs.length) | 0];
        }
        const a = pts[p.pair[0]];
        const b = pts[p.pair[1]];
        pulsePos[i * 3] = a.x + (b.x - a.x) * p.t;
        pulsePos[i * 3 + 1] = a.y + (b.y - a.y) * p.t;
        pulsePos[i * 3 + 2] = a.z + (b.z - a.z) * p.t;
      }
      pulseGeo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      io.disconnect();
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      dot.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className={className} />;
}

function makeDotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.35, "rgba(255,255,255,0.7)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
