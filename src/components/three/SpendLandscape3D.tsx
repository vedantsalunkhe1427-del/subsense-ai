import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SubscriptionItem } from '../../data/prdData';
import { computeHealthScore, MONTHLY_BUDGET } from '../../data/prdData';

interface Props {
  subscriptions: SubscriptionItem[];
  cancelledIds: Set<string>;
}

export default function SpendLandscape3D({ subscriptions, cancelledIds }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const subsRef = useRef(subscriptions);
  const cancelledRef = useRef(cancelledIds);

  useEffect(() => {
    subsRef.current = subscriptions;
    cancelledRef.current = cancelledIds;
  }, [subscriptions, cancelledIds]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 640;
    const height = el.clientHeight || 290;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 9.5);
    camera.lookAt(0, 0.8, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const l1 = new THREE.PointLight(0x189f95, 42, 25);
    l1.position.set(4, 6, 5);
    scene.add(l1);
    const l2 = new THREE.PointLight(0xffffff, 22, 25);
    l2.position.set(-5, 4, 2);
    scene.add(l2);

    const root = new THREE.Group();
    scene.add(root);

    const grid = new THREE.GridHelper(11, 14, 0x189f95, 0x222222);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    root.add(grid);

    const count = subscriptions.length;
    const spacing = Math.min(1.12, 8.6 / Math.max(1, count));
    const startX = -((count - 1) * spacing) / 2;

    const bars: { id: string; mesh: THREE.Mesh; currentH: number }[] = [];

    subscriptions.forEach((s, i) => {
      const geo = new THREE.BoxGeometry(spacing * 0.62, 1, 0.72);
      const score = computeHealthScore(s, MONTHLY_BUDGET);
      const col = score.band === 'Keep' ? 0x189f95 : score.band === 'Review' ? 0xc7c7c7 : 0x4b4b4b;
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: score.band === 'Keep' ? 0.3 : 0.08,
        metalness: 0.4,
        roughness: 0.3,
        transparent: true,
        opacity: 0.92,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(startX + i * spacing, 0.5, 0);
      root.add(mesh);

      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 })
      );
      mesh.add(wire);

      bars.push({ id: s.id, mesh, currentH: 0.5 });
    });

    let isDragging = false;
    let prevX = 0;
    let targetY = -0.25;
    let curY = targetY;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      targetY += (e.clientX - prevX) * 0.007;
      prevX = e.clientX;
    };
    const onUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || 640;
      const h = el.clientHeight || 290;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const maxPrice = Math.max(1100, ...subscriptions.map((s) => s.monthlyEquivalent));
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!isDragging) {
        targetY = Math.sin(t * 0.25) * 0.28;
      }
      curY += (targetY - curY) * 0.05;
      root.rotation.y = curY;

      const cSet = cancelledRef.current;
      bars.forEach((b) => {
        const sub = subsRef.current.find((s) => s.id === b.id);
        if (!sub) return;
        const isCancelled = cSet.has(b.id);
        const targetH = isCancelled ? 0.08 : Math.max(0.22, (sub.monthlyEquivalent / maxPrice) * 3.1);
        b.currentH += (targetH - b.currentH) * 0.1;
        b.mesh.scale.y = b.currentH;
        b.mesh.position.y = b.currentH / 2;
        const mat = b.mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = isCancelled ? 0.22 : 0.92;
        mat.emissiveIntensity = isCancelled ? 0.02 : 0.3;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [subscriptions.length]);

  return (
    <div className="relative w-full h-[270px] rounded-[6px] overflow-hidden stratzi-panel">
      <div className="pointer-events-none absolute top-3.5 left-4 z-10 stratzi-panel rounded-full px-3 py-1 text-[11px] text-slate-300">
        3D Spend Terrain · Collapsed Bars = Freed Cashflow
      </div>
      <div ref={containerRef} className="w-full h-full touch-none cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 z-10 flex flex-wrap justify-center gap-1.5">
        {subscriptions.map((s) => {
          const isC = cancelledIds.has(s.id);
          return (
            <span
              key={s.id}
              className={`px-2 py-0.5 rounded text-[10px] font-mono-num border ${
                isC
                  ? 'border-white/5 text-slate-500 line-through bg-black/30'
                  : 'border-white/10 text-slate-300 bg-[#111111]/80'
              }`}
            >
              {s.name.split(' ')[0]} ₹{s.monthlyEquivalent}
            </span>
          );
        })}
      </div>
    </div>
  );
}
