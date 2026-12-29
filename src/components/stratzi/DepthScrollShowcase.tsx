import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ShieldCheck, Layers, Activity, FileText, Trophy, ChevronDown } from 'lucide-react';
import type { SubscriptionItem, FreeTrialItem } from '../../data/prdData';
import { computeHealthScore, MONTHLY_BUDGET } from '../../data/prdData';

interface Props {
  subscriptions: SubscriptionItem[];
  cancelledIds: Set<string>;
  trials: FreeTrialItem[];
  onJumpToSection: (id: string) => void;
  onActiveChange?: (info: { num: string; label: string } | null) => void;
}

interface SlideDef {
  id: string;
  targetSectionId: string;
  num: string;
  date: string;
  mood: string;
  label: string;
  title: string;
  lead: string;
  accent: string;
  rgb: [number, number, number];
  icon: typeof Layers;
}

const SLIDES: SlideDef[] = [
  {
    id: 'dz-07',
    targetSectionId: 'section-dashboard',
    num: '07',
    date: 'FR1–FR13',
    mood: 'Live Dashboard',
    label: '07 · Dashboard',
    title: 'Every rupee tracked with zero guesswork.',
    lead: 'Unifies UPI AutoPay, debit/credit cards, and app stores into one deterministic ledger—converting annual and quarterly plans to exact monthly equivalents.',
    accent: '#189f95',
    rgb: [24, 159, 149],
    icon: Layers,
  },
  {
    id: 'dz-08',
    targetSectionId: 'section-architecture',
    num: '08',
    date: 'Sections 9 & 11',
    mood: '3D Pipeline & AI',
    label: '08 · Pipeline & AI',
    title: 'Deterministic math sealed from AI drift.',
    lead: 'Rules and SQL calculate every figure. The LLM layer only classifies fuzzy merchants, detects overlaps, and explains verified backend outputs.',
    accent: '#21b3a8',
    rgb: [33, 179, 168],
    icon: ShieldCheck,
  },
  {
    id: 'dz-09',
    targetSectionId: 'section-health',
    num: '09',
    date: 'FR14–FR17',
    mood: 'Health Score Lab',
    label: '09 · Health Lab',
    title: 'Five weighted pillars score every subscription.',
    lead: 'Self-reported usage (35%), value (25%), importance (20%), uniqueness (10%), and affordability (10%) combine into Keep, Review, or Cancel bands.',
    accent: '#189f95',
    rgb: [24, 159, 149],
    icon: Activity,
  },
  {
    id: 'dz-10',
    targetSectionId: 'section-blueprint',
    num: '10',
    date: '6-Week MVP',
    mood: 'PRD Blueprint',
    label: '10 · Blueprint',
    title: 'Focused scope shipped in six clear weeks.',
    lead: 'MoSCoW-prioritized roadmap from IIIT Nagpur student validation and CSV pattern testing to live recommendations and 22 testable requirements.',
    accent: '#c7c7c7',
    rgb: [176, 190, 196],
    icon: FileText,
  },
  {
    id: 'dz-11',
    targetSectionId: 'section-trust',
    num: '11',
    date: 'DPDP Act',
    mood: 'Metrics & Plans',
    label: '11 · Metrics',
    title: 'Measured by verified savings, never lock-in.',
    lead: 'North Star: ₹300 verified monthly savings per active user with 0% wrong calculations, raw CSV discard, and transparent ₹0 / ₹49 / ₹99 pricing hypotheses.',
    accent: '#21b3a8',
    rgb: [33, 179, 168],
    icon: Trophy,
  },
];

const STEP = 1400; // px along Z-axis between cards (matches zee-x-fifa-case-study)
const DW = 1.0;
const TR = 1.25;

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function smooth(x: number) {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export default function DepthScrollShowcase({
  subscriptions,
  cancelledIds,
  trials,
  onJumpToSection,
  onActiveChange,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const [fallbackMode, setFallbackMode] = useState(false);

  const activeSubs = useMemo(
    () => subscriptions.filter((s) => !cancelledIds.has(s.id)),
    [subscriptions, cancelledIds]
  );
  const monthlySpend = activeSubs.reduce((sum, s) => sum + s.monthlyEquivalent, 0);
  const savedMonthly = subscriptions
    .filter((s) => cancelledIds.has(s.id))
    .reduce((sum, s) => sum + s.monthlyEquivalent, 0);
  const budgetPct = ((monthlySpend / MONTHLY_BUDGET) * 100).toFixed(1);
  const keepCount = activeSubs.filter((s) => computeHealthScore(s, MONTHLY_BUDGET).band === 'Keep').length;
  const cancelCount = activeSubs.filter((s) => computeHealthScore(s, MONTHLY_BUDGET).band === 'Consider cancelling').length;

  // Build dwell/transit keyframe table
  const { segs, tot } = useMemo(() => {
    const arr: { type: 'd' | 't'; i: number; w: number; p0: number; p1: number }[] = [];
    let total = 0;
    for (let i = 0; i < SLIDES.length; i++) {
      arr.push({ type: 'd', i, w: DW, p0: 0, p1: 0 });
      total += DW;
      if (i < SLIDES.length - 1) {
        arr.push({ type: 't', i, w: TR, p0: 0, p1: 0 });
        total += TR;
      }
    }
    let acc = 0;
    arr.forEach((s) => {
      s.p0 = acc / total;
      acc += s.w;
      s.p1 = acc / total;
    });
    return { segs: arr, tot: total };
  }, []);

  const jumpToCard = (idx: number) => {
    const section = sectionRef.current;
    if (!section) return;
    if (fallbackMode) {
      cardRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const seg = segs.find((s) => s.type === 'd' && s.i === idx);
    const p = seg ? (seg.p0 + seg.p1) / 2 : idx / (SLIDES.length - 1);
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + p * scrollable, behavior: 'smooth' });
  };

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const cv = canvasRef.current;
    if (!section || !stage) return;

    const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const shouldEnable = () => !reduceMQ.matches && window.innerWidth >= 860 && window.innerHeight >= 580;

    let enabled = shouldEnable();
    setFallbackMode(!enabled);

    const setHeight = () => {
      if (!enabled) {
        section.style.height = 'auto';
        return;
      }
      const unit = Math.max(window.innerHeight * 0.5, 360);
      section.style.height = `${Math.round(window.innerHeight + tot * unit)}px`;
    };

    // Place cards at -i * STEP along Z-axis
    cardRefs.current.forEach((c, i) => {
      if (c) c.style.setProperty('--z', `${-i * STEP}px`);
    });

    const camZfromP = (p: number) => {
      const cp = clamp(p, 0, 1);
      for (let j = 0; j < segs.length; j++) {
        const s = segs[j];
        if (cp <= s.p1 || j === segs.length - 1) {
          const f = s.p1 > s.p0 ? (cp - s.p0) / (s.p1 - s.p0) : 0;
          return s.type === 'd' ? s.i * STEP : (s.i + smooth(clamp(f, 0, 1))) * STEP;
        }
      }
      return (SLIDES.length - 1) * STEP;
    };

    // Forward-streaming particle starfield
    let pctx: CanvasRenderingContext2D | null = null;
    let pw = 0;
    let ph = 0;
    const parts: { x: number; y: number; z: number }[] = [];
    const curCol = { r: 24, g: 159, b: 149 };
    let tgtCol = SLIDES[0].rgb;

    const sizeCanvas = () => {
      if (!cv) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      pw = cv.clientWidth || window.innerWidth;
      ph = cv.clientHeight || window.innerHeight;
      cv.width = Math.round(pw * dpr);
      cv.height = Math.round(ph * dpr);
      pctx = cv.getContext('2d');
      if (pctx) pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!parts.length && pw > 0) {
        const n = Math.min(180, Math.max(75, Math.round((pw * ph) / 8400)));
        for (let k = 0; k < n; k++) {
          parts.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() });
        }
      }
    };

    const drawParticles = (camVel: number) => {
      if (!pctx || !pw || !ph) return;
      curCol.r += (tgtCol[0] - curCol.r) * 0.05;
      curCol.g += (tgtCol[1] - curCol.g) * 0.05;
      curCol.b += (tgtCol[2] - curCol.b) * 0.05;

      const g = pctx.createRadialGradient(pw / 2, ph * 0.44, 0, pw / 2, ph * 0.44, Math.max(pw, ph) * 0.85);
      g.addColorStop(0, `rgba(${(curCol.r * 0.48) | 0},${(curCol.g * 0.48) | 0},${(curCol.b * 0.48) | 0},0.48)`);
      g.addColorStop(0.55, 'rgba(10,12,13,0.65)');
      g.addColorStop(1, 'rgba(5,6,8,0.96)');
      pctx.clearRect(0, 0, pw, ph);
      pctx.fillStyle = g;
      pctx.fillRect(0, 0, pw, ph);

      const cx = pw / 2;
      const cy = ph * 0.48;
      const f = Math.min(pw, ph) * 0.92;
      const speed = 0.001 + Math.min(camVel, 500) * 0.000018;

      for (const pt of parts) {
        pt.z -= speed;
        if (pt.z <= 0.02) {
          pt.x = Math.random() * 2 - 1;
          pt.y = Math.random() * 2 - 1;
          pt.z = 1;
        }
        const sx = cx + (pt.x / pt.z) * f * 0.5;
        const sy = cy + (pt.y / pt.z) * f * 0.5;
        if (sx < -30 || sx > pw + 30 || sy < -30 || sy > ph + 30) continue;
        const r = Math.max(0.45, (1 - pt.z) * 2.5);
        const al = Math.min(1, 1 - pt.z) * 0.65;
        pctx.beginPath();
        pctx.arc(sx, sy, r, 0, Math.PI * 2);
        pctx.fillStyle = `rgba(${curCol.r | 0},${curCol.g | 0},${curCol.b | 0},${al.toFixed(3)})`;
        pctx.fill();
      }
    };

    let camZcur = 0;
    let camZprev = 0;
    let activeIdx = -1;
    let rafId = 0;
    let lastInZone = false;

    const getProgress = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      return clamp(-rect.top / scrollable, 0, 1);
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!enabled) return;

      const rect = section.getBoundingClientRect();
      const inZone = rect.top <= 40 && rect.bottom >= window.innerHeight * 0.45;
      const visible = rect.bottom > -200 && rect.top < window.innerHeight + 200;
      if (!visible) {
        if (lastInZone) {
          lastInZone = false;
          onActiveChange?.(null);
        }
        return;
      }

      const p = getProgress();
      const target = camZfromP(p);
      camZcur += (target - camZcur) * 0.12;
      if (Math.abs(target - camZcur) < 0.3) camZcur = target;
      const camVel = Math.abs(camZcur - camZprev);
      camZprev = camZcur;

      stage.style.transform = `translateZ(${camZcur.toFixed(1)}px)`;

      let nearest = 0;
      let minAbs = Infinity;

      for (let i = 0; i < SLIDES.length; i++) {
        const z = camZcur - i * STEP;
        const appr = clamp((z + STEP) / STEP, 0, 1);
        const leave = clamp(z / (0.72 * STEP), 0, 1);
        const op = clamp(appr / 0.6, 0, 1) * (1 - leave);
        const blur = (1 - appr) * 4.5 + leave * 9.5;
        const card = cardRefs.current[i];
        if (card) {
          card.style.setProperty('--app', appr.toFixed(3));
          card.style.opacity = op.toFixed(3);
          card.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
          card.style.visibility = op < 0.015 ? 'hidden' : 'visible';
          card.style.pointerEvents = op > 0.6 && leave < 0.3 ? 'auto' : 'none';
          card.classList.toggle('active', appr > 0.6 && leave < 0.5);
        }
        const a = Math.abs(z);
        if (a < minAbs) {
          minAbs = a;
          nearest = i;
        }
      }

      if (nearest !== activeIdx) {
        activeIdx = nearest;
        const slide = SLIDES[nearest];
        tgtCol = slide.rgb;
        if (moodRef.current) {
          moodRef.current.textContent = `${slide.num} · ${slide.mood}`;
          moodRef.current.style.color = slide.accent;
        }
        if (progRef.current) {
          progRef.current.style.background = slide.accent;
        }
        dotRefs.current.forEach((d, idx) => d?.classList.toggle('on', idx === nearest));
        if (inZone) {
          lastInZone = true;
          onActiveChange?.({ num: slide.num, label: slide.mood });
        }
      } else if (inZone && !lastInZone) {
        lastInZone = true;
        onActiveChange?.({ num: SLIDES[nearest].num, label: SLIDES[nearest].mood });
      } else if (!inZone && lastInZone) {
        lastInZone = false;
        onActiveChange?.(null);
      }

      if (progRef.current) {
        progRef.current.style.width = `${(p * 100).toFixed(2)}%`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = p > 0.04 ? '0' : '1';
      }

      drawParticles(camVel);
    };

    const handleResize = () => {
      enabled = shouldEnable();
      setFallbackMode(!enabled);
      setHeight();
      if (enabled) sizeCanvas();
    };

    setHeight();
    if (enabled) sizeCanvas();
    rafId = requestAnimationFrame(tick);

    window.addEventListener('resize', handleResize);
    reduceMQ.addEventListener('change', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      reduceMQ.removeEventListener('change', handleResize);
      onActiveChange?.(null);
    };
  }, [segs, tot, onActiveChange]);

  return (
    <section
      ref={sectionRef}
      id="depth-journey"
      className={`dz-section ${fallbackMode ? 'dz-fallback' : ''}`}
      aria-label="Z-Axis Depth-Scroll Overview of Chapters 07 to 11"
    >
      <div className="dz-pin">
        <canvas ref={canvasRef} className="dz-particles" />
        <div className="dz-vignette" />

        {/* HUD matching zee-x-fifa-case-study.vercel.app */}
        <div className="dz-hud pointer-events-none">
          <div className="absolute top-[74px] left-0 right-0 text-center px-4 z-10">
            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6e6e6e]">
              Depth-Scroll Walkthrough · Chapters 07–11
            </div>
            <div
              ref={moodRef}
              className="text-lg sm:text-2xl font-semibold tracking-[-0.02em] mt-1 transition-colors duration-500 text-[#189f95]"
            >
              07 · Live Dashboard
            </div>
          </div>

          {/* Left vertical dot rail */}
          <div className="dz-rail">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                type="button"
                className="dz-dot"
                style={{ '--acc': slide.accent } as React.CSSProperties}
                onClick={() => jumpToCard(idx)}
                aria-label={`Jump to ${slide.label}`}
              >
                <span className="lab">{slide.label}</span>
              </button>
            ))}
          </div>

          {/* Scroll cue */}
          <div
            ref={hintRef}
            className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#6e6e6e] transition-opacity duration-300 z-10"
          >
            <span>Scroll along Z-axis</span>
            <span className="w-6 h-6 rounded-full border border-[#2e2e2e] flex items-center justify-center dz-cue-bob">
              <ChevronDown className="w-3.5 h-3.5 text-[#189f95]" />
            </span>
          </div>

          {/* Bottom 3px progress rail */}
          <div className="absolute left-0 right-0 bottom-0 h-[3px] bg-white/[0.08] z-10">
            <div ref={progRef} className="h-full w-0 bg-[#189f95] transition-colors duration-500" />
          </div>
        </div>

        {/* 3D Z-Axis Card Stage */}
        <div ref={stageRef} className="dz-stage">
          {SLIDES.map((slide, idx) => {
            const Icon = slide.icon;
            return (
              <div
                key={slide.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="dz-card"
                style={{ '--acc': slide.accent } as React.CSSProperties}
              >
                {/* Layer 1: Kicker */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: slide.accent }}>
                    <span className="w-7 h-[2px]" style={{ backgroundColor: slide.accent }} />
                    <span>{slide.num} · {slide.mood}</span>
                    <span className="text-[#6e6e6e] tracking-[0.12em]">{slide.date}</span>
                  </div>
                  <Icon className="w-5 h-5" style={{ color: slide.accent }} />
                </div>

                {/* Layer 2: Display Headline */}
                <h2 className="mt-3 text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.03] text-white max-w-3xl">
                  {slide.title}
                </h2>

                {/* Layer 3: Lead Copy */}
                <p className="mt-3 text-sm sm:text-base text-[#c7c7c7] leading-relaxed max-w-2xl">
                  {slide.lead}
                </p>

                {/* Layer 4: Live Data / Visual Block tailored to each chapter */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                  {idx === 0 && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4">
                          <div className="text-[10px] uppercase tracking-[0.14em] text-[#6e6e6e]">Active Spend</div>
                          <div className="text-2xl sm:text-3xl font-bold font-mono-num text-white mt-1">₹{monthlySpend.toLocaleString('en-IN')}</div>
                          <div className="text-[11px] text-[#189f95] mt-1">{budgetPct}% of ₹8,000 budget</div>
                        </div>
                        <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4">
                          <div className="text-[10px] uppercase tracking-[0.14em] text-[#6e6e6e]">Claimed Savings</div>
                          <div className="text-2xl sm:text-3xl font-bold font-mono-num text-[#189f95] mt-1">₹{savedMonthly.toLocaleString('en-IN')}</div>
                          <div className="text-[11px] text-[#6e6e6e] mt-1">{trials.length} free trials tracked</div>
                        </div>
                      </div>
                      <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4 space-y-3 flex flex-col justify-center">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#6e6e6e]">CSV Detection Acceptance (FR2–FR5)</div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between"><span className="text-[#c7c7c7]">Netflix Standard (3 repeats)</span><span className="text-[#189f95] font-medium">High Confidence</span></div>
                          <div className="flex justify-between"><span className="text-[#c7c7c7]">Spotify Individual (3 repeats)</span><span className="text-[#189f95] font-medium">High Confidence</span></div>
                          <div className="flex justify-between"><span className="text-[#6e6e6e]">Swiggy / Amazon one-offs</span><span className="text-[#6e6e6e]">Ignored</span></div>
                        </div>
                      </div>
                    </>
                  )}

                  {idx === 1 && (
                    <>
                      <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4 space-y-2.5 text-xs">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#189f95]">Deterministic Core</div>
                        <div className="flex justify-between text-[#c7c7c7]"><span>Totals, budgets, health score</span><span className="text-white font-mono-num">SQL &amp; Python</span></div>
                        <div className="flex justify-between text-[#c7c7c7]"><span>IST renewal scheduler</span><span className="text-white font-mono-num">99% target</span></div>
                        <div className="flex justify-between text-[#c7c7c7]"><span>Wrong financial calculations</span><span className="text-[#189f95] font-mono-num">0%</span></div>
                      </div>
                      <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4 space-y-2.5 text-xs">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#c7c7c7]">Isolated AI Explainer</div>
                        <div className="flex justify-between text-[#c7c7c7]"><span>Fuzzy merchants &amp; overlaps</span><span className="text-white">NLP + Embeddings</span></div>
                        <div className="flex justify-between text-[#c7c7c7]"><span>Copilot responses (&lt; 4s)</span><span className="text-white">Read-only context</span></div>
                        <div className="flex justify-between text-[#c7c7c7]"><span>Account identifiers sent</span><span className="text-[#189f95] font-mono-num">None</span></div>
                      </div>
                    </>
                  )}

                  {idx === 2 && (
                    <>
                      <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4 space-y-2.5">
                        {[
                          { label: 'Usage frequency (30d)', w: '35%' },
                          { label: 'Value for money (1–5)', w: '25%' },
                          { label: 'Importance rating (1–5)', w: '20%' },
                          { label: 'Uniqueness & Affordability', w: '20%' },
                        ].map((m) => (
                          <div key={m.label} className="space-y-1">
                            <div className="flex justify-between text-[11px]"><span className="text-[#c7c7c7]">{m.label}</span><span className="text-[#189f95] font-mono-num">{m.w}</span></div>
                            <div className="h-[6px] rounded-[2px] bg-white/[0.08] overflow-hidden">
                              <div className="dz-meter-fill" style={{ '--w': m.w } as React.CSSProperties} />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4 flex flex-col justify-center">
                          <div className="text-[10px] uppercase tracking-[0.14em] text-[#6e6e6e]">Keep Band (70–100)</div>
                          <div className="text-3xl font-bold font-mono-num text-[#189f95] mt-1">{keepCount}</div>
                          <div className="text-[11px] text-[#6e6e6e] mt-1">Active subscriptions</div>
                        </div>
                        <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4 flex flex-col justify-center">
                          <div className="text-[10px] uppercase tracking-[0.14em] text-[#6e6e6e]">Cancel Band (0–29)</div>
                          <div className="text-3xl font-bold font-mono-num text-white mt-1">{cancelCount}</div>
                          <div className="text-[11px] text-[#6e6e6e] mt-1">Immediate waste</div>
                        </div>
                      </div>
                    </>
                  )}

                  {idx === 3 && (
                    <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      {[
                        ['W1', 'Research', 'Freeze scope'],
                        ['W2', 'Core DB', 'Manual entry'],
                        ['W3', 'CSV Engine', '95% precision'],
                        ['W4', 'Dashboard', '₹3,694 check'],
                        ['W5', 'Health & AI', 'Clear reasons'],
                        ['W6', 'Pilot Launch', '5–10 users'],
                      ].map(([wk, title, exit]) => (
                        <div key={wk} className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-3">
                          <div className="text-[10px] font-mono-num font-bold text-[#189f95]">{wk}</div>
                          <div className="text-xs font-semibold text-white mt-1">{title}</div>
                          <div className="text-[10px] text-[#6e6e6e] mt-1">{exit}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {idx === 4 && (
                    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#6e6e6e]">North Star Target</div>
                        <div className="text-3xl font-bold font-mono-num text-[#189f95] mt-1">₹300/mo</div>
                        <div className="text-[11px] text-[#c7c7c7] mt-1">Verified savings per active user</div>
                      </div>
                      <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#6e6e6e]">Precision / Recall</div>
                        <div className="text-3xl font-bold font-mono-num text-white mt-1">95% / 90%</div>
                        <div className="text-[11px] text-[#c7c7c7] mt-1">On recurring detection tests</div>
                      </div>
                      <div className="rounded-[6px] bg-white/[0.03] border border-[#222222] p-4">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-[#6e6e6e]">Pricing Hypothesis</div>
                        <div className="text-3xl font-bold font-mono-num text-white mt-1">₹0 / ₹49 / ₹99</div>
                        <div className="text-[11px] text-[#c7c7c7] mt-1">Payments deferred post-MVP</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Layer 5: Action Link directly into full interactive workspace below */}
                <div className="mt-6 pt-4 border-t border-[#222222] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#6e6e6e]">
                    Interactive workspace for Chapter {slide.num} lives directly below.
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToSection(slide.targetSectionId)}
                    className="stratzi-btn h-10 px-4 text-xs"
                  >
                    Open {slide.mood} <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
