import { useEffect, useRef } from 'react';

export type StratziStage = 'hero' | 'today' | 'with' | 'ecosystem' | 'privacy' | 'cta';

interface NodeState {
  x: number;
  y: number;
  tx: number;
  ty: number;
  r: number;
  tr: number;
  alpha: number;
  talpha: number;
  color: 'teal' | 'white' | 'dim';
  phase: number;
}

interface Packet {
  fromIdx: number;
  toIdx: number;
  t: number;
  speed: number;
}

interface Props {
  stage: StratziStage;
  activeFeatureIdx: number;
  cancelledCount: number;
}

const NODE_COUNT = 132;
const FEATURE_LABELS = [
  'MANUAL & CSV',
  'DETECT ENGINE',
  'SPEND DASHBOARD',
  'IST REMINDERS',
  'HEALTH SCORE',
  'CANCEL STEPS',
];
const SUB_LABELS = [
  'CANVA PRO ₹499',
  'FITNESS ₹300',
  'PRIME ₹299',
  'NETFLIX ₹649',
  'SPOTIFY ₹119',
  'YOUTUBE ₹149',
  'G-ONE ₹650',
  'AI PLAN ₹1,029',
];
const CHANNEL_LABELS = ['UPI', 'CARD', 'DEBIT', 'PLAY', 'APP', 'BANK', 'MAIL', 'CSV'];

function buildSlashMarkPoints(cx: number, cy: number, scale: number, count: number) {
  // 4 clean diagonal geometric slashes forming the SubSense / Stratzi-style signature emblem
  const bars = [
    { x1: -0.78, y1: 0.42, x2: -0.32, y2: -0.58 },
    { x1: -0.34, y1: 0.56, x2: 0.14, y2: -0.52 },
    { x1: 0.08, y1: 0.52, x2: 0.56, y2: -0.56 },
    { x1: 0.46, y1: 0.36, x2: 0.84, y2: -0.38 },
  ];
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const bar = bars[i % bars.length];
    const t = ((Math.floor(i / bars.length) + 0.5) / Math.ceil(count / bars.length));
    const jitterX = (Math.sin(i * 12.9898) * 0.5) * 0.065;
    const jitterY = (Math.cos(i * 78.233) * 0.5) * 0.065;
    pts.push({
      x: cx + (bar.x1 + (bar.x2 - bar.x1) * t + jitterX) * scale,
      y: cy + (bar.y1 + (bar.y2 - bar.y1) * t + jitterY) * scale,
    });
  }
  return pts;
}

export default function StratziMorphCanvas({ stage, activeFeatureIdx }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<StratziStage>(stage);
  const featureRef = useRef<number>(activeFeatureIdx);

  useEffect(() => {
    stageRef.current = stage;
    featureRef.current = activeFeatureIdx;
  }, [stage, activeFeatureIdx]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth || 720;
    let height = canvas.clientHeight || 540;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas) return;
      width = canvas.clientWidth || 720;
      height = canvas.clientHeight || 540;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    // Initialize drifting ambient background particles
    const ambient = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.sin(i * 2.3) * 0.14),
      vy: (Math.cos(i * 1.9) * 0.12),
      r: 0.9 + (i % 3) * 0.45,
    }));

    // Initialize morphable foreground nodes
    const nodes: NodeState[] = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: width * 0.5 + (Math.random() - 0.5) * 260,
      y: height * 0.5 + (Math.random() - 0.5) * 260,
      tx: width * 0.5,
      ty: height * 0.5,
      r: 2,
      tr: 2,
      alpha: 0.6,
      talpha: 0.6,
      color: i % 3 === 0 ? 'white' : 'teal',
      phase: i * 0.43,
    }));

    const packets: Packet[] = Array.from({ length: 14 }, (_, i) => ({
      fromIdx: i % 6,
      toIdx: (i + 1) % 6,
      t: (i * 0.13) % 1,
      speed: 0.0045 + (i % 3) * 0.0018,
    }));

    let frameId = 0;
    let time = 0;

    const drawRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const computeTargets = (st: StratziStage, t: number) => {
      const isWide = width >= 620;
      const cx = st === 'hero' ? (isWide ? width * 0.5 : width * 0.5) : width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) * 0.36;

      if (st === 'hero' || st === 'cta') {
        const markPts = buildSlashMarkPoints(cx, cy, scale * (st === 'cta' ? 0.92 : 1.05), NODE_COUNT);
        nodes.forEach((n, i) => {
          n.tx = markPts[i].x + Math.sin(t * 0.8 + n.phase) * 3.5;
          n.ty = markPts[i].y + Math.cos(t * 0.7 + n.phase) * 3.5;
          n.tr = i % 5 === 0 ? 3.2 : 1.8;
          n.talpha = i % 4 === 0 ? 0.95 : 0.62;
          n.color = i % 6 === 0 ? 'white' : 'teal';
        });
      } else if (st === 'today') {
        // Chaotic orbiting subscription fragments around [UPI + CARDS]
        nodes.forEach((n, i) => {
          if (i < 8) {
            const ang = (i / 8) * Math.PI * 2 + t * 0.14;
            const rad = scale * (0.85 + (i % 2) * 0.22);
            n.tx = cx + Math.cos(ang) * rad;
            n.ty = cy + Math.sin(ang) * rad * 0.78;
            n.tr = 4.6;
            n.talpha = 0.95;
            n.color = 'white';
          } else {
            const ang = i * 2.399 + t * (0.05 + (i % 4) * 0.015);
            const rad = scale * (0.35 + ((i * 37) % 100) / 100 * 1.15);
            n.tx = cx + Math.cos(ang) * rad;
            n.ty = cy + Math.sin(ang) * rad * 0.84;
            n.tr = 1.6;
            n.talpha = 0.35;
            n.color = i % 5 === 0 ? 'white' : 'dim';
          }
        });
      } else if (st === 'with') {
        // Radial Hub-and-Spoke: central engine -> 6 teal feature nodes -> outer ring of 8 subs + halo
        const activeF = featureRef.current;
        nodes.forEach((n, i) => {
          if (i < 6) {
            const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const rad = scale * 0.62;
            n.tx = cx + Math.cos(ang) * rad;
            n.ty = cy + Math.sin(ang) * rad;
            n.tr = i === activeF ? 6.5 : 4.5;
            n.talpha = i === activeF ? 1 : 0.75;
            n.color = 'teal';
          } else if (i < 14) {
            const subIdx = i - 6;
            const ang = (subIdx / 8) * Math.PI * 2 + t * 0.06;
            const rad = scale * 1.16;
            n.tx = cx + Math.cos(ang) * rad;
            n.ty = cy + Math.sin(ang) * rad * 0.92;
            n.tr = 3.4;
            n.talpha = 0.88;
            n.color = 'white';
          } else {
            const ring = i % 2 === 0 ? 1.16 : 0.62;
            const ang = (i / NODE_COUNT) * Math.PI * 2 + t * 0.04;
            const rad = scale * ring + Math.sin(t + n.phase) * 4;
            n.tx = cx + Math.cos(ang) * rad;
            n.ty = cy + Math.sin(ang) * rad * 0.92;
            n.tr = 1.4;
            n.talpha = 0.24;
            n.color = i % 3 === 0 ? 'teal' : 'dim';
          }
        });
      } else {
        // Ecosystem & Privacy: structured 4-layer vertical stack!
        const row1Y = cy - scale * 0.95; // Channels / Users
        const row2Y = cy - scale * 0.42; // 8 Subscription tiles
        const row3Y = cy + scale * 0.24; // SubSense AI brain + 6 deterministic squares
        const row4Y = cy + scale * 0.92; // Supabase RLS vault
        const spanW = Math.min(width * 0.78, scale * 2.55);

        nodes.forEach((n, i) => {
          if (i < 8) {
            const x = cx - spanW / 2 + (i / 7) * spanW;
            n.tx = x;
            n.ty = row1Y;
            n.tr = 3.2;
            n.talpha = 0.9;
            n.color = 'white';
          } else if (i < 16) {
            const idx = i - 8;
            const x = cx - spanW / 2 + (idx / 7) * spanW;
            n.tx = x;
            n.ty = row2Y;
            n.tr = 3.0;
            n.talpha = 0.9;
            n.color = 'teal';
          } else if (i < 42) {
            // Left brain neural mesh inside SubSense box
            const bIdx = i - 16;
            const cols = 6;
            const row = Math.floor(bIdx / cols);
            const col = bIdx % cols;
            const brainCx = cx - spanW * 0.23;
            n.tx = brainCx + (col - 2.5) * 18 + Math.sin(t + n.phase) * 3;
            n.ty = row3Y + (row - 2) * 13 + Math.cos(t + n.phase) * 2.5;
            n.tr = 1.9;
            n.talpha = 0.85;
            n.color = 'teal';
          } else if (i < 48) {
            // 6 solid agent/engine nodes on right of SubSense box
            const aIdx = i - 42;
            const ax = cx + spanW * 0.14 + (aIdx % 3) * 34;
            const ay = row3Y + (Math.floor(aIdx / 3) - 0.5) * 30;
            n.tx = ax;
            n.ty = ay;
            n.tr = 4.2;
            n.talpha = 0.95;
            n.color = 'teal';
          } else if (i < 58) {
            // Bottom vault cluster
            const vAng = ((i - 48) / 10) * Math.PI * 2 + t * 0.15;
            n.tx = cx + Math.cos(vAng) * 26;
            n.ty = row4Y + Math.sin(vAng) * 16;
            n.tr = 2.0;
            n.talpha = 0.72;
            n.color = 'teal';
          } else {
            // Ambient deflected dots outside privacy boundary
            const outerAng = i * 2.1 + t * 0.03;
            const ox = cx + Math.cos(outerAng) * (spanW * 0.68 + (i % 5) * 14);
            const oy = cy + Math.sin(outerAng) * (scale * 1.25 + (i % 3) * 12);
            n.tx = ox;
            n.ty = oy;
            n.tr = 1.2;
            n.talpha = st === 'privacy' ? 0.2 : 0.14;
            n.color = 'dim';
          }
        });
      }
    };

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      time += 0.016;
      const st = stageRef.current;
      const isWide = width >= 620;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) * 0.36;

      ctx.clearRect(0, 0, width, height);

      // Soft radial Stratzi teal atmospheric glow behind center
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, scale * 1.35);
      grad.addColorStop(0, 'rgba(24, 159, 149, 0.20)');
      grad.addColorStop(0.55, 'rgba(24, 159, 149, 0.05)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Drifting ambient constellation
      ctx.lineWidth = 0.6;
      ambient.forEach((p, idx) => {
        p.x = (p.x + p.vx + width) % width;
        p.y = (p.y + p.vy + height) % height;
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        for (let j = idx + 1; j < ambient.length; j++) {
          const q = ambient[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 85) {
            ctx.strokeStyle = `rgba(255,255,255,${0.035 * (1 - d / 85)})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      });

      computeTargets(st, time);

      // Smooth exponential interpolation (Stratzi fluid morph)
      nodes.forEach((n) => {
        n.x += (n.tx - n.x) * 0.08;
        n.y += (n.ty - n.y) * 0.08;
        n.r += (n.tr - n.r) * 0.1;
        n.alpha += (n.talpha - n.alpha) * 0.08;
      });

      // Stage-specific crisp structural lines & labels
      if (st === 'hero' || st === 'cta') {
        // Delicate teal constellation mesh across the slash mark
        for (let i = 0; i < 90; i++) {
          for (let j = i + 1; j < 90; j++) {
            const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
            if (d < 38) {
              ctx.strokeStyle = `rgba(24,159,149,${0.26 * (1 - d / 38)})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[j].y);
              ctx.stroke();
            }
          }
        }
      } else if (st === 'today') {
        // Faint dashed links to scattered central hub
        ctx.save();
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(nodes[i].x, nodes[i].y);
          ctx.stroke();
        }
        ctx.restore();

        // Central [UPI + CARDS] box
        ctx.fillStyle = '#0e0e0e';
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1.2;
        drawRoundRect(cx - 48, cy - 22, 96, 44, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#c7c7c7';
        ctx.font = '500 10px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SCATTERED', cx, cy - 3);
        ctx.fillStyle = '#6e6e6e';
        ctx.fillText('₹3,694 / MO', cx, cy + 12);

        // Labels around chaotic nodes
        ctx.font = '500 9px "Helvetica Neue", Helvetica, Arial, sans-serif';
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = i < 2 ? 'rgba(255,255,255,0.92)' : 'rgba(199,199,199,0.68)';
          ctx.fillText(SUB_LABELS[i], nodes[i].x, nodes[i].y - 11);
        }
      } else if (st === 'with') {
        const activeF = featureRef.current;
        // Faint orbital rings
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, scale * 1.16, scale * 1.16 * 0.92, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(24,159,149,0.22)';
        ctx.beginPath();
        ctx.arc(cx, cy, scale * 0.62, 0, Math.PI * 2);
        ctx.stroke();

        // Spokes center -> 6 features
        for (let i = 0; i < 6; i++) {
          const isAct = i === activeF;
          ctx.strokeStyle = isAct ? '#189f95' : 'rgba(24,159,149,0.28)';
          ctx.lineWidth = isAct ? 1.8 : 0.9;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(nodes[i].x, nodes[i].y);
          ctx.stroke();

          ctx.fillStyle = isAct ? '#ffffff' : '#6e6e6e';
          ctx.font = `${isAct ? '600' : '500'} 9px "Helvetica Neue", Helvetica, Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(FEATURE_LABELS[i], nodes[i].x, nodes[i].y + (nodes[i].y < cy ? -14 : 18));
        }

        // Links active feature -> outer nodes
        for (let j = 6; j < 14; j++) {
          ctx.strokeStyle = 'rgba(255,255,255,0.09)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(nodes[activeF].x, nodes[activeF].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }

        // Central glowing SubSense node
        ctx.fillStyle = '#0c1c1b';
        ctx.strokeStyle = '#189f95';
        ctx.lineWidth = 1.6;
        drawRoundRect(cx - 42, cy - 22, 84, 44, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '600 10px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SUBSENSE', cx, cy + 3);
      } else {
        // ECOSYSTEM or PRIVACY 4-layer vertical stack
        const row1Y = cy - scale * 0.95;
        const row2Y = cy - scale * 0.42;
        const row3Y = cy + scale * 0.24;
        const row4Y = cy + scale * 0.92;
        const spanW = Math.min(width * 0.78, scale * 2.55);

        // Privacy dashed boundary perimeter
        if (st === 'privacy') {
          ctx.save();
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = '#189f95';
          ctx.lineWidth = 1.3;
          drawRoundRect(cx - spanW * 0.58, row1Y - 46, spanW * 1.16, row4Y - row1Y + 94, 14);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#189f95';
          ctx.font = '500 9px "Helvetica Neue", Helvetica, Arial, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('YOUR BOUNDARY · DPDP COMPLIANT', cx - spanW * 0.58 + 14, row1Y - 54);
          ctx.textAlign = 'right';
          ctx.fillStyle = '#6e6e6e';
          ctx.fillText('RAW CSV DISCARDED · RLS OWNED BY YOU', cx + spanW * 0.58 - 14, row4Y + 64);
        }

        // Layer headers
        ctx.fillStyle = '#6e6e6e';
        ctx.font = '500 9px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PAYMENT CHANNELS & USERS', cx, row1Y - 22);
        ctx.fillText('WHERE SUBSCRIPTIONS LIVE', cx, row2Y - 22);

        // Vertical conduits row1 -> row2 -> row3
        ctx.strokeStyle = 'rgba(255,255,255,0.09)';
        ctx.lineWidth = 0.8;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y + 8);
          ctx.lineTo(nodes[i + 8].x, nodes[i + 8].y - 12);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(nodes[i + 8].x, nodes[i + 8].y + 12);
          ctx.lineTo(cx, row3Y - 46);
          ctx.stroke();

          // Dark rounded tile behind each channel in row2
          ctx.fillStyle = '#111111';
          ctx.strokeStyle = '#262626';
          ctx.lineWidth = 1;
          drawRoundRect(nodes[i + 8].x - 16, row2Y - 12, 32, 24, 5);
          ctx.fill();
          ctx.stroke();

          if (isWide) {
            ctx.fillStyle = '#c7c7c7';
            ctx.font = '500 7px "Helvetica Neue", Helvetica, Arial, sans-serif';
            ctx.fillText(CHANNEL_LABELS[i], nodes[i + 8].x, row2Y + 21);
          }
        }

        // SubSense AI teal-bordered layer container (row3)
        const boxW = spanW * 1.04;
        const boxH = 92;
        ctx.fillStyle = 'rgba(13, 24, 23, 0.82)';
        ctx.strokeStyle = 'rgba(24, 159, 149, 0.65)';
        ctx.lineWidth = 1.2;
        drawRoundRect(cx - boxW / 2, row3Y - boxH / 2, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#189f95';
        ctx.font = '600 8.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('DETERMINISTIC MATH', cx - boxW / 2 + 16, row3Y - boxH / 2 + 15);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#c7c7c7';
        ctx.fillText('AI EXPLAINER LAYER', cx + boxW / 2 - 16, row3Y - boxH / 2 + 15);

        // Internal neural mesh lines for brain nodes (16..41)
        for (let a = 16; a < 42; a++) {
          for (let b = a + 1; b < 42; b++) {
            const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
            if (d < 34) {
              ctx.strokeStyle = `rgba(24,159,149,${0.32 * (1 - d / 34)})`;
              ctx.lineWidth = 0.6;
              ctx.beginPath();
              ctx.moveTo(nodes[a].x, nodes[a].y);
              ctx.lineTo(nodes[b].x, nodes[b].y);
              ctx.stroke();
            }
          }
        }

        // Conduit row3 -> row4
        ctx.strokeStyle = 'rgba(24,159,149,0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx, row3Y + boxH / 2);
        ctx.lineTo(cx, row4Y - 22);
        ctx.stroke();

        // Bottom Vault box (row4)
        ctx.fillStyle = '#0e1918';
        ctx.strokeStyle = '#189f95';
        ctx.lineWidth = 1.3;
        drawRoundRect(cx - 64, row4Y - 22, 128, 44, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '600 10px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SUPABASE + RLS', cx, row4Y + 4);

        // Animated data packets flowing vertically
        packets.forEach((p, idx) => {
          p.t = (p.t + p.speed) % 1;
          const colIdx = idx % 8;
          const px = nodes[colIdx].x + (cx - nodes[colIdx].x) * p.t * (p.t > 0.5 ? 1 : 0);
          const py = row1Y + (row4Y - row1Y) * p.t;
          ctx.fillStyle = idx % 2 === 0 ? '#21b3a8' : '#ffffff';
          ctx.beginPath();
          ctx.arc(p.t > 0.5 ? cx : px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Render all foreground constellation nodes
      nodes.forEach((n) => {
        const fill =
          n.color === 'teal'
            ? `rgba(24, 159, 149, ${n.alpha})`
            : n.color === 'white'
            ? `rgba(255, 255, 255, ${n.alpha})`
            : `rgba(110, 110, 110, ${n.alpha})`;
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      aria-label="Interactive morphing architecture diagram"
    />
  );
}
