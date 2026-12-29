import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ShieldCheck, Cpu, Sparkles, RotateCcw } from 'lucide-react';

export interface PipelineNode {
  id: string;
  label: string;
  sublabel: string;
  layer: 'Deterministic' | 'AI-Assisted' | 'Storage & UI';
  pos: [number, number, number];
  color: number;
  hex: string;
  stack: string;
  details: string;
  frMapping: string;
}

export const PIPELINE_NODES: PipelineNode[] = [
  {
    id: 'webapp',
    label: 'Web App',
    sublabel: 'Next.js · Tailwind · Recharts',
    layer: 'Storage & UI',
    pos: [-4.6, 0.2, 0.4],
    color: 0xc7c7c7,
    hex: '#c7c7c7',
    stack: 'Next.js, Tailwind CSS, shadcn/ui, Recharts on Vercel',
    details: 'Captures manual entry, CSV uploads with column mapping, usage check-ins, and presents deterministic spend cards & IST reminders.',
    frMapping: 'FR1, FR2, FR5, FR6–FR10',
  },
  {
    id: 'api',
    label: 'FastAPI Engine',
    sublabel: 'Python · Pandas',
    layer: 'Deterministic',
    pos: [-2.4, 1.25, -0.4],
    color: 0x189f95,
    hex: '#189f95',
    stack: 'Python FastAPI + Pandas deployed on Render',
    details: 'Parses redacted CSV statements, converts annual/quarterly cycles to monthly equivalents, and immediately discards raw CSV files.',
    frMapping: 'FR2, FR7, DPDP Privacy',
  },
  {
    id: 'detection',
    label: 'Recurring Detection',
    sublabel: 'Rules & Pattern Match',
    layer: 'Deterministic',
    pos: [-0.2, 0.35, 0.85],
    color: 0x189f95,
    hex: '#189f95',
    stack: 'Merchant similarity + frequency + amount + repetition rules',
    details: '3+ matching charges = high confidence; 2 = “possible”; 1 known merchant = review suggestion. User confirms before saving (95% precision / 90% recall target).',
    frMapping: 'FR3, FR4, FR5',
  },
  {
    id: 'db',
    label: 'Supabase DB',
    sublabel: 'PostgreSQL + RLS Auth',
    layer: 'Storage & UI',
    pos: [1.6, -1.15, -0.6],
    color: 0x21b3a8,
    hex: '#21b3a8',
    stack: 'PostgreSQL + Auth with Row-Level Security on Supabase',
    details: 'Restricts every record strictly to its owner. Powers SQL totals, budgets, health score arithmetic, and full data deletion.',
    frMapping: 'Section 12 Privacy & RLS',
  },
  {
    id: 'analytics',
    label: 'Analytics & Rules',
    sublabel: '0% Math Error Layer',
    layer: 'Deterministic',
    pos: [2.5, 1.3, 0.55],
    color: 0x189f95,
    hex: '#189f95',
    stack: 'SQL aggregations, deterministic Python math, IST scheduler',
    details: 'Computes exact monthly/annual spend, budget share, cost-per-use, FR14 health score (0–100), and IST reminder triggers.',
    frMapping: 'FR6–FR16, FR21',
  },
  {
    id: 'ai',
    label: 'AI Copilot Layer',
    sublabel: 'Gemini / OpenAI + Embeddings',
    layer: 'AI-Assisted',
    pos: [4.65, 0.05, 0.15],
    color: 0xffffff,
    hex: '#f0f0f0',
    stack: 'Gemini / OpenAI API + Sentence Transformers',
    details: 'Classifies fuzzy merchants, checks overlapping embeddings, and explains computed backend numbers in plain language — NEVER computes figures.',
    frMapping: 'FR17, FR19–FR22',
  },
];

const EDGES: [string, string][] = [
  ['webapp', 'api'],
  ['api', 'detection'],
  ['detection', 'db'],
  ['db', 'analytics'],
  ['analytics', 'ai'],
  ['analytics', 'webapp'],
  ['ai', 'webapp'],
];

interface Props {
  selectedNodeId: string;
  onSelectNode: (id: string) => void;
}

export default function ArchitecturePipeline3D({ selectedNodeId, onSelectNode }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [resetTick, setResetTick] = useState(0);
  const selRef = useRef(selectedNodeId);
  const onSelectRef = useRef(onSelectNode);

  useEffect(() => {
    selRef.current = selectedNodeId;
    onSelectRef.current = onSelectNode;
  }, [selectedNodeId, onSelectNode]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 720;
    const height = el.clientHeight || 430;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 11.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const p1 = new THREE.PointLight(0x189f95, 40, 28);
    p1.position.set(-3, 5, 4);
    scene.add(p1);
    const p2 = new THREE.PointLight(0xc7c7c7, 26, 25);
    p2.position.set(5, 2, 4);
    scene.add(p2);

    const root = new THREE.Group();
    scene.add(root);

    // Floor subtle grid
    const grid = new THREE.GridHelper(13, 18, 0x189f95, 0x222222);
    grid.position.y = -2.35;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.25;
    root.add(grid);

    // Translucent Deterministic vs AI Boundary Plane
    const boundaryGeo = new THREE.PlaneGeometry(5.0, 4.8);
    const boundaryMat = new THREE.MeshBasicMaterial({
      color: 0xc7c7c7,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
    });
    const boundaryPlane = new THREE.Mesh(boundaryGeo, boundaryMat);
    boundaryPlane.position.set(3.55, 0.1, 0);
    boundaryPlane.rotation.y = Math.PI / 2;
    root.add(boundaryPlane);

    const boundaryEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(boundaryGeo),
      new THREE.LineBasicMaterial({ color: 0xc7c7c7, transparent: true, opacity: 0.45 })
    );
    boundaryEdges.position.copy(boundaryPlane.position);
    boundaryEdges.rotation.copy(boundaryPlane.rotation);
    root.add(boundaryEdges);

    // Nodes
    const nodeMeshes: { id: string; group: THREE.Group; box: THREE.Mesh; ring: THREE.Mesh; basePos: THREE.Vector3 }[] = [];
    const nodeMap = new Map<string, THREE.Vector3>();

    PIPELINE_NODES.forEach((n) => {
      const group = new THREE.Group();
      const basePos = new THREE.Vector3(...n.pos);
      group.position.copy(basePos);

      const geo =
        n.layer === 'Deterministic'
          ? new THREE.BoxGeometry(1.12, 0.72, 0.84)
          : n.layer === 'AI-Assisted'
          ? new THREE.OctahedronGeometry(0.62, 0)
          : new THREE.CylinderGeometry(0.56, 0.56, 0.68, 24);

      const mat = new THREE.MeshStandardMaterial({
        color: 0x111111,
        emissive: n.color,
        emissiveIntensity: 0.42,
        metalness: 0.5,
        roughness: 0.25,
      });
      const box = new THREE.Mesh(geo, mat);
      box.userData = { nodeId: n.id };
      group.add(box);

      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: n.color, transparent: true, opacity: 0.75 })
      );
      group.add(wire);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.84, 0.02, 10, 48),
        new THREE.MeshBasicMaterial({ color: n.color, transparent: true, opacity: 0.35 })
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);

      root.add(group);
      nodeMeshes.push({ id: n.id, group, box, ring, basePos });
      nodeMap.set(n.id, basePos);
    });

    // Curved conduits & animated data packets
    const packets: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; speed: number; offset: number }[] = [];

    EDGES.forEach(([from, to], idx) => {
      const a = nodeMap.get(from);
      const b = nodeMap.get(to);
      if (!a || !b) return;
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      mid.y += idx >= 5 ? -0.95 : 0.7;
      mid.z += idx % 2 === 0 ? 0.5 : -0.5;

      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const pts = curve.getPoints(36);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const col = to === 'ai' ? 0xc7c7c7 : idx >= 5 ? 0x21b3a8 : 0x189f95;
      const line = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.45 })
      );
      root.add(line);

      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 12, 12),
        new THREE.MeshBasicMaterial({ color: col })
      );
      root.add(pkt);
      packets.push({ curve, mesh: pkt, speed: 0.28 + (idx % 3) * 0.08, offset: idx * 0.21 });
    });

    // Controls
    let isDragging = false;
    let dragMoved = false;
    let prevX = 0;
    let prevY = 0;
    let targetY = 0.08;
    let targetX = 0.1;
    let curY = targetY;
    let curX = targetX;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
        targetY += dx * 0.006;
        targetX = Math.max(-0.45, Math.min(0.6, targetX + dy * 0.004));
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };
    const onUp = () => {
      if (!dragMoved) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(nodeMeshes.map((n) => n.box));
        if (hits.length > 0) {
          onSelectRef.current(hits[0].object.userData.nodeId as string);
        }
      }
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || 720;
      const h = el.clientHeight || 430;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        targetY = Math.sin(t * 0.22) * 0.16;
      }
      curY += (targetY - curY) * 0.05;
      curX += (targetX - curX) * 0.05;
      root.rotation.y = curY;
      root.rotation.x = curX;

      nodeMeshes.forEach((n, i) => {
        const isSel = selRef.current === n.id;
        n.group.position.y = n.basePos.y + Math.sin(t * 1.1 + i * 0.9) * 0.09;
        const s = isSel ? 1.28 : 1.0;
        n.group.scale.lerp(new THREE.Vector3(s, s, s), 0.1);
        n.ring.rotation.z = t * (isSel ? 1.8 : 0.5);
        (n.ring.material as THREE.MeshBasicMaterial).opacity = isSel ? 0.95 : 0.28;
        (n.box.material as THREE.MeshStandardMaterial).emissiveIntensity = isSel ? 0.85 : 0.36;
      });

      packets.forEach((p) => {
        const u = (t * p.speed + p.offset) % 1;
        p.mesh.position.copy(p.curve.getPointAt(u));
      });

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes.map((n) => n.box));
      renderer.domElement.style.cursor = isDragging ? 'grabbing' : hits.length > 0 ? 'pointer' : 'grab';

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
  }, [resetTick]);

  return (
    <div className="relative w-full h-[380px] sm:h-[430px] rounded-[6px] overflow-hidden stratzi-panel">
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap gap-2">
        <span className="stratzi-panel rounded-full px-3 py-1 text-[11px] text-[#189f95] flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" /> Deterministic Zone (SQL · Math · Rules)
        </span>
        <span className="stratzi-panel rounded-full px-3 py-1 text-[11px] text-[#c7c7c7] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> AI Boundary Plane (Explain Only)
        </span>
      </div>

      <button
        onClick={() => setResetTick((v) => v + 1)}
        title="Reset View"
        className="absolute top-4 right-4 z-10 stratzi-panel rounded-full p-2 text-slate-300 hover:text-[#189f95] transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>

      <div ref={containerRef} className="w-full h-full touch-none" />

      <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="stratzi-panel rounded-full px-3 py-1 flex items-center gap-1.5">
          <Cpu className="w-3 h-3 text-[#21b3a8]" /> Click any 3D node to inspect its PRD spec · Drag to orbit
        </span>
        <div className="flex flex-wrap gap-1.5 pointer-events-auto">
          {PIPELINE_NODES.map((n) => (
            <button
              key={n.id}
              onClick={() => onSelectNode(n.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer border ${
                selectedNodeId === n.id
                  ? 'bg-[#189f95]/15 border-[#189f95]/50 text-white'
                  : 'bg-[#111111]/80 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
