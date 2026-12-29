import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface PillarData {
  label: string;
  weight: string;
  value: number; // 0–100
  color: string;
}

interface Props {
  pillars: PillarData[];
  totalScore: number;
  band: 'Keep' | 'Review' | 'Consider cancelling';
}

export default function HealthScorePrism3D({ pillars, totalScore, band }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillarsRef = useRef(pillars);
  const bandRef = useRef(band);

  useEffect(() => {
    pillarsRef.current = pillars;
    bandRef.current = band;
  }, [pillars, band]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 500;
    const height = el.clientHeight || 390;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 4.1, 8.2);
    camera.lookAt(0, 0.7, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const key = new THREE.PointLight(0x189f95, 45, 25);
    key.position.set(4, 6, 4);
    scene.add(key);
    const fill = new THREE.PointLight(0xffffff, 22, 25);
    fill.position.set(-5, 4, -2);
    scene.add(fill);

    const root = new THREE.Group();
    scene.add(root);

    // Base circular platform
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.4, 0.18, 48),
      new THREE.MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.5,
        roughness: 0.4,
      })
    );
    base.position.y = -0.09;
    root.add(base);

    // Score threshold rings (30 = Cancel, 70 = Keep)
    const ring30 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.015, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x6e6e6e, transparent: true, opacity: 0.55 })
    );
    ring30.rotation.x = Math.PI / 2;
    ring30.position.y = (30 / 100) * 3.1;
    root.add(ring30);

    const ring70 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.015, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x189f95, transparent: true, opacity: 0.6 })
    );
    ring70.rotation.x = Math.PI / 2;
    ring70.position.y = (70 / 100) * 3.1;
    root.add(ring70);

    // 5 Weighted 3D Pillars arranged in a semicircle/row
    const radius = 1.95;
    const barMeshes: { mesh: THREE.Mesh; cap: THREE.Mesh; wire: THREE.LineSegments }[] = [];

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const geo = new THREE.BoxGeometry(0.74, 1, 0.74);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x189f95,
        emissive: 0x189f95,
        emissiveIntensity: 0.28,
        metalness: 0.35,
        roughness: 0.25,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, 0.5, z);
      root.add(mesh);

      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 })
      );
      mesh.add(wire);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.08, 0.84),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })
      );
      cap.position.set(x, 1.0, z);
      root.add(cap);

      barMeshes.push({ mesh, cap, wire });
    }

    // Center aggregate score column
    const centerGeo = new THREE.CylinderGeometry(0.46, 0.56, 1, 6);
    const centerMat = new THREE.MeshStandardMaterial({
      color: 0x189f95,
      emissive: 0x189f95,
      emissiveIntensity: 0.45,
      metalness: 0.5,
      roughness: 0.2,
    });
    const centerMesh = new THREE.Mesh(centerGeo, centerMat);
    centerMesh.position.y = 0.5;
    root.add(centerMesh);

    let isDragging = false;
    let prevX = 0;
    let targetRotY = 0.35;
    let curRotY = targetRotY;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.008;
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
      const w = el.clientWidth || 500;
      const h = el.clientHeight || 390;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const currentHeights = [1, 1, 1, 1, 1];
    let currentCenterH = 1;
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!isDragging) targetRotY += 0.003;
      curRotY += (targetRotY - curRotY) * 0.06;
      root.rotation.y = curRotY;

      const curPillars = pillarsRef.current;
      const curBand = bandRef.current;
      const mainHex =
        curBand === 'Keep' ? 0x189f95 : curBand === 'Review' ? 0xc7c7c7 : 0x6e6e6e;

      let weightedSum = 0;
      curPillars.forEach((p, idx) => {
        const targetH = Math.max(0.12, (p.value / 100) * 3.1);
        currentHeights[idx] += (targetH - currentHeights[idx]) * 0.12;
        const h = currentHeights[idx];

        const entry = barMeshes[idx];
        entry.mesh.scale.y = h;
        entry.mesh.position.y = h / 2;
        entry.cap.position.y = h + 0.05;

        const barColor =
          p.value >= 70 ? 0x189f95 : p.value >= 30 ? 0xc7c7c7 : 0x6e6e6e;
        const mat = entry.mesh.material as THREE.MeshStandardMaterial;
        mat.color.setHex(barColor);
        mat.emissive.setHex(barColor);

        const weightNum = idx === 0 ? 0.35 : idx === 1 ? 0.25 : idx === 2 ? 0.2 : 0.1;
        weightedSum += p.value * weightNum;
      });

      const targetCenterH = Math.max(0.18, (weightedSum / 100) * 3.1);
      currentCenterH += (targetCenterH - currentCenterH) * 0.12;
      centerMesh.scale.y = currentCenterH;
      centerMesh.position.y = currentCenterH / 2;
      centerMat.color.setHex(mainHex);
      centerMat.emissive.setHex(mainHex);
      centerMesh.rotation.y += 0.01;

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
  }, []);

  const bandColor =
    band === 'Keep' ? 'text-[#189f95] border-[#189f95]/40' : band === 'Review' ? 'text-[#c7c7c7] border-[#c7c7c7]/40' : 'text-[#6e6e6e] border-[#6e6e6e]/40';

  return (
    <div className="relative w-full h-[390px] rounded-[6px] overflow-hidden stratzi-panel">
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <div className="stratzi-panel rounded-full px-3 py-1 text-[11px] text-slate-300">
          3D Weighted Health Prism · Drag to Rotate
        </div>
        <div className={`stratzi-panel rounded-full px-3 py-1 text-xs font-mono-num font-bold border ${bandColor}`}>
          {totalScore}/100 · {band}
        </div>
      </div>

      <div ref={containerRef} className="w-full h-full touch-none cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none absolute bottom-3 left-4 right-4 z-10 flex flex-wrap justify-between gap-1.5">
        {pillars.map((p) => (
          <div key={p.label} className="stratzi-panel rounded-lg px-2 py-1 text-[10px] text-slate-300">
            <span className="text-slate-400">{p.label} ({p.weight}):</span>{' '}
            <span className="font-mono-num font-semibold text-white">{p.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
