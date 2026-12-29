import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { SubscriptionItem } from '../../data/prdData';
import { computeCostPerUse, computeHealthScore, MONTHLY_BUDGET } from '../../data/prdData';
import { RotateCcw, Sparkles } from 'lucide-react';

interface Props {
  subscriptions: SubscriptionItem[];
  cancelledIds: Set<string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function SubscriptionOrbit3D({
  subscriptions,
  cancelledIds,
  selectedId,
  onSelect,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<SubscriptionItem | null>(null);
  const [resetTick, setResetTick] = useState(0);

  // Refs to keep animation loop fresh without tearing down WebGL context
  const subsRef = useRef(subscriptions);
  const cancelledRef = useRef(cancelledIds);
  const selectedRef = useRef(selectedId);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    subsRef.current = subscriptions;
    cancelledRef.current = cancelledIds;
    selectedRef.current = selectedId;
    onSelectRef.current = onSelect;
  }, [subscriptions, cancelledIds, selectedId, onSelect]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 560;
    const height = el.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07090d, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 9.6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0x10e5a3, 45, 30);
    keyLight.position.set(0, 3, 2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 30, 30);
    rimLight.position.set(-7, 5, -5);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    // Central SubSense Core (icosahedron + wireframe shell)
    const coreGeo = new THREE.IcosahedronGeometry(0.92, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b1716,
      emissive: 0x10e5a3,
      emissiveIntensity: 0.45,
      metalness: 0.65,
      roughness: 0.2,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(coreMesh);

    const coreWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.18, 1)),
      new THREE.LineBasicMaterial({ color: 0x10e5a3, transparent: true, opacity: 0.42 })
    );
    root.add(coreWire);

    // Soft halo ring around core
    const haloGeo = new THREE.TorusGeometry(1.45, 0.02, 16, 80);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2.2;
    root.add(halo);

    // Outer orbital rings (budget boundary visual)
    const ringRadii = [2.65, 3.65, 4.6];
    ringRadii.forEach((r, idx) => {
      const rGeo = new THREE.TorusGeometry(r, 0.012, 12, 100);
      const rMat = new THREE.MeshBasicMaterial({
        color: idx === 2 ? 0x10e5a3 : 0xffffff,
        transparent: true,
        opacity: idx === 2 ? 0.24 : 0.09,
      });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.rotation.x = Math.PI / 2;
      root.add(ring);
    });

    // Subtle floating starfield particles
    const starCount = 160;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 6 + Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.7;
      starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      starPos[i * 3 + 1] = Math.sin(phi) * r;
      starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.055, transparent: true, opacity: 0.45 })
    );
    scene.add(stars);

    // Subscription node meshes
    const nodeEntries: {
      id: string;
      mesh: THREE.Mesh;
      ring: THREE.Mesh;
      line: THREE.Line;
      baseRadius: number;
      angleOffset: number;
      speed: number;
      tiltY: number;
      size: number;
    }[] = [];

    subscriptions.forEach((sub, i) => {
      const score = computeHealthScore(sub, MONTHLY_BUDGET);
      const col =
        score.band === 'Keep' ? 0x10e5a3 : score.band === 'Review' ? 0xf59e0b : 0xf43f5e;
      const size = 0.24 + Math.min(0.32, (sub.monthlyEquivalent / 1050) * 0.3);
      const baseRadius = score.band === 'Keep' ? 2.65 : score.band === 'Review' ? 3.65 : 4.55;
      const angleOffset = (i / subscriptions.length) * Math.PI * 2;
      const tiltY = (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 3) * 0.16);

      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.35,
        metalness: 0.3,
        roughness: 0.25,
        transparent: true,
        opacity: 0.96,
      });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 24, 24), mat);
      mesh.userData = { subId: sub.id };
      root.add(mesh);

      // Orbit ring around individual planet
      const pRing = new THREE.Mesh(
        new THREE.TorusGeometry(size * 1.48, 0.015, 8, 36),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 })
      );
      pRing.rotation.x = Math.PI / 2.6;
      mesh.add(pRing);

      // Connecting ray to central core
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(baseRadius, 0, 0),
      ]);
      const line = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.22 })
      );
      root.add(line);

      nodeEntries.push({
        id: sub.id,
        mesh,
        ring: pRing,
        line,
        baseRadius,
        angleOffset,
        speed: 0.18 + (i % 3) * 0.04,
        tiltY,
        size,
      });
    });

    // Interaction state (drag to rotate + raycasting)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.35;
    let targetRotX = 0.16;
    let currentRotY = targetRotY;
    let currentRotX = targetRotX;
    let dragMoved = false;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
        targetRotY += dx * 0.006;
        targetRotX = Math.max(-0.55, Math.min(0.65, targetRotX + dy * 0.005));
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };

    const onPointerUp = () => {
      if (!dragMoved) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(nodeEntries.map((n) => n.mesh));
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.subId as string;
          onSelectRef.current(hitId);
        }
      }
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointer.set(-10, -10);
      setHovered(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const handleResize = () => {
      if (!el) return;
      const w = el.clientWidth || 560;
      const h = el.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        targetRotY += 0.0014;
      }
      currentRotY += (targetRotY - currentRotY) * 0.06;
      currentRotX += (targetRotX - currentRotX) * 0.06;
      root.rotation.y = currentRotY;
      root.rotation.x = currentRotX;

      coreMesh.rotation.y = t * 0.35;
      coreMesh.rotation.z = t * 0.2;
      coreWire.rotation.y = -t * 0.22;
      halo.rotation.z = t * 0.3;

      stars.rotation.y = t * 0.025;

      // Update nodes based on latest cancelled/selected state
      const cancelledSet = cancelledRef.current;
      const selId = selectedRef.current;

      nodeEntries.forEach((entry, i) => {
        const isCancelled = cancelledSet.has(entry.id);
        const isSelected = selId === entry.id;
        const sub = subsRef.current.find((s) => s.id === entry.id);
        if (!sub) return;

        const angle = entry.angleOffset + t * entry.speed;
        const radius = isCancelled ? entry.baseRadius + 1.05 : entry.baseRadius;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(t * 0.9 + i * 1.1) * entry.tiltY;

        entry.mesh.position.set(x, y, z);
        const targetScale = isSelected ? 1.38 : isCancelled ? 0.58 : 1.0;
        entry.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        entry.ring.rotation.z = t * 0.8 + i;

        const mat = entry.mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = isCancelled ? 0.24 : 0.96;
        mat.emissiveIntensity = isSelected ? 0.9 : isCancelled ? 0.05 : 0.36;

        const posArr = entry.line.geometry.attributes.position.array as Float32Array;
        posArr[3] = x;
        posArr[4] = y;
        posArr[5] = z;
        entry.line.geometry.attributes.position.needsUpdate = true;
        const lMat = entry.line.material as THREE.LineBasicMaterial;
        lMat.opacity = isSelected ? 0.72 : isCancelled ? 0.04 : 0.18;
      });

      // Hover detection
      if (!isDragging && pointer.x >= -1 && pointer.x <= 1) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(nodeEntries.map((n) => n.mesh));
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.subId as string;
          const found = subsRef.current.find((s) => s.id === hitId) || null;
          setHovered(found);
          renderer.domElement.style.cursor = 'pointer';
        } else {
          setHovered(null);
          renderer.domElement.style.cursor = 'grab';
        }
      } else {
        renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [subscriptions.length, resetTick]);

  const activeSub =
    hovered || subscriptions.find((s) => s.id === selectedId) || null;
  const activeScore = activeSub ? computeHealthScore(activeSub, MONTHLY_BUDGET) : null;

  return (
    <div className="relative w-full h-[440px] sm:h-[500px] rounded-2xl overflow-hidden glass-card">
      {/* Subtle legend top-left */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
        <span className="glass-pill rounded-full px-3 py-1 text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-[#10E5A3]" />
          Interactive 3D Orbit · Drag &amp; Click Nodes
        </span>
      </div>

      {/* Reset camera button */}
      <button
        onClick={() => setResetTick((v) => v + 1)}
        title="Reset 3D Orbit"
        className="absolute top-4 right-4 z-10 glass-pill rounded-full p-2 text-slate-300 hover:text-[#10E5A3] hover:border-[#10E5A3]/40 transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>

      {/* WebGL Mount */}
      <div ref={containerRef} className="w-full h-full touch-none" />

      {/* Bottom Legend */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="glass-pill rounded-full px-3 py-1.5 flex items-center gap-3 text-[11px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#10E5A3]" /> Keep (70–100)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> Review (30–69)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F43F5E]" /> Cancel (0–29)
          </span>
        </div>

        {activeSub && activeScore && (
          <div className="glass-pill rounded-xl px-3.5 py-2 border-[#10E5A3]/30 flex items-center gap-3 text-xs">
            <div>
              <div className="font-semibold text-white flex items-center gap-2">
                {activeSub.name}
                {cancelledIds.has(activeSub.id) && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                    Cancelled
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                {activeSub.paymentMethod} · {computeCostPerUse(activeSub.monthlyEquivalent, activeSub.usesIn30Days)}
              </div>
            </div>
            <div className="h-7 w-px bg-white/10" />
            <div className="text-right">
              <div className="font-mono-num font-bold text-[#10E5A3]">
                ₹{activeSub.monthlyEquivalent}/mo
              </div>
              <div className="text-[11px] text-slate-400 font-mono-num">
                Score {activeScore.total}/100
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
