import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  GraduationCap,
  Briefcase,
  Users,
  Laptop,
  Plus,
  Minus,
} from 'lucide-react';
import StratziMorphCanvas, { type StratziStage } from './StratziMorphCanvas';
import type { SubscriptionItem } from '../../data/prdData';

interface Props {
  subscriptions: SubscriptionItem[];
  cancelledIds: Set<string>;
  onApplyPreset: (ids: string[]) => void;
  onStageChange: (stage: StratziStage, progress: number) => void;
}

export const STORY_STAGES: { id: StratziStage; num: string; label: string }[] = [
  { id: 'hero', num: '01', label: 'Overview' },
  { id: 'today', num: '02', label: 'Today' },
  { id: 'with', num: '03', label: 'With SubSense' },
  { id: 'ecosystem', num: '04', label: 'Ecosystem' },
  { id: 'privacy', num: '05', label: 'Privacy' },
  { id: 'cta', num: '06', label: 'Roadmap' },
];

const FEATURE_ACCORDION = [
  {
    num: '01',
    title: 'Manual entry & CSV upload',
    desc: 'Capture name, ₹ amount, billing cycle, and payment method in seconds — or upload a redacted bank CSV with column mapping and error checks (FR1–FR2).',
  },
  {
    num: '02',
    title: 'Deterministic recurring detection',
    desc: 'Weighs merchant similarity, frequency, amount stability, and repetitions. 3+ repeats = High confidence; nothing is added until you confirm (FR3–FR5).',
  },
  {
    num: '03',
    title: 'Unified spend dashboard',
    desc: 'Shows active count, monthly & annual equivalents, budget share, upcoming renewals, unused subscriptions, and active free trials in one view (FR6–FR7).',
  },
  {
    num: '04',
    title: 'IST renewal & trial reminders',
    desc: 'Alerts fire once per due item in Indian Standard Time (default 3 days lead time), with snooze, cancellation guide, and mark-cancelled actions (FR8–FR10).',
  },
  {
    num: '05',
    title: 'Health score & cost per use',
    desc: 'Transparent 0–100 score weighted 35% Usage, 25% Value, 20% Importance, 10% Uniqueness, 10% Affordability — explicitly showing “No usage” at zero (FR14–FR16).',
  },
  {
    num: '06',
    title: 'Verified cancellation steps',
    desc: 'Links directly to official billing pages with last-verified check dates, while Essential services like backup storage stay protected (FR12–FR13).',
  },
];

const WATERMARKS: Record<StratziStage, string> = {
  hero: 'SUBSENSE',
  today: 'TODAY',
  with: 'WITH SUBSENSE',
  ecosystem: 'ECOSYSTEM',
  privacy: 'PRIVATE',
  cta: 'SUBSENSE.AI',
};

export default function StratziScrollExperience({
  cancelledIds,
  onApplyPreset,
  onStageChange,
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<StratziStage>('hero');
  const [progress, setProgress] = useState<number>(0);
  const [activeFeatureIdx, setActiveFeatureIdx] = useState<number>(1);
  const [strikeKey, setStrikeKey] = useState(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const el = trackRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
          const rawP = Math.max(0, Math.min(1, -rect.top / scrollable));
          setProgress(rawP);

          // Map scroll fraction [0..1] cleanly to our 6 Stratzi stages
          let nextStage: StratziStage = 'hero';
          if (rawP < 0.14) nextStage = 'hero';
          else if (rawP < 0.30) nextStage = 'today';
          else if (rawP < 0.50) {
            nextStage = 'with';
            // Gently cycle accordion feature spotlight as user scrolls inside "With SubSense"
            const subP = (rawP - 0.30) / 0.20;
            const autoIdx = Math.min(5, Math.max(0, Math.floor(subP * 6)));
            setActiveFeatureIdx(autoIdx);
          } else if (rawP < 0.68) nextStage = 'ecosystem';
          else if (rawP < 0.84) nextStage = 'privacy';
          else nextStage = 'cta';

          setStage((prev) => {
            if (prev !== nextStage && nextStage === 'cta') {
              setStrikeKey((k) => k + 1);
            }
            return nextStage;
          });
          onStageChange(nextStage, rawP);
        }
        ticking = false;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [onStageChange]);

  const scrollToStage = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const targets = [0.02, 0.20, 0.38, 0.58, 0.76, 0.94];
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const y = el.offsetTop + targets[idx] * scrollable;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const stageIndex = STORY_STAGES.findIndex((s) => s.id === stage);

  return (
    <section
      ref={trackRef}
      id="story-stage"
      className="relative w-full"
      style={{ height: '620vh' }}
    >
      {/* Pinned Full-Viewport Stratzi.ai Sticky Stage */}
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between overflow-hidden pt-16">
        {/* Faint oversized Stratzi watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-14 right-6 font-bold uppercase tracking-[0.06em] text-[56px] sm:text-[98px] lg:text-[138px] leading-none text-white/[0.028] transition-all duration-700"
        >
          {WATERMARKS[stage]}
        </div>

        {/* Main 2-column stage split */}
        <div className="flex-1 max-w-[1360px] w-full mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 items-center relative z-10 min-h-0 overflow-y-auto lg:overflow-visible">
          {/* Left half — Morphing Constellation Canvas */}
          <div
            className={`relative transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              stage === 'cta'
                ? 'lg:col-span-12 h-[200px] sm:h-[240px] lg:h-[290px]'
                : 'lg:col-span-6 h-[220px] sm:h-[280px] lg:h-[580px]'
            }`}
          >
            <StratziMorphCanvas
              stage={stage}
              activeFeatureIdx={activeFeatureIdx}
              cancelledCount={cancelledIds.size}
            />
          </div>

          {/* Right half — Editorial Stage Copy */}
          <div
            className={`relative transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              stage === 'cta'
                ? 'lg:col-span-12 text-center flex flex-col items-center pb-4'
                : 'lg:col-span-6 lg:pl-10 py-4'
            }`}
          >
            <AnimatePresence mode="wait">
              {stage === 'hero' && (
                <motion.div
                  key="hero"
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="stratzi-tag">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#189f95] stratzi-pulse" />
                    Draft v1.0 · 29 Dec 2026
                  </div>

                  <h1 className="text-4xl sm:text-5xl xl:text-[66px] font-bold tracking-[-0.028em] leading-[1.02] text-white">
                    Every recurring rupee, seen &amp; explained.
                  </h1>

                  <p className="text-[15px] sm:text-[17px] text-[#c7c7c7] leading-[1.55] max-w-lg">
                    SubSense AI brings UPI AutoPay, cards, and app stores into one deterministic workspace.{' '}
                    <span className="text-white font-medium">Code calculates every number.</span>{' '}
                    AI only classifies, interprets, and explains.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onApplyPreset([])}
                      className={`px-3 py-1.5 rounded-[4px] text-xs border transition-colors cursor-pointer ${
                        cancelledIds.size === 0
                          ? 'border-[#189f95] text-white bg-[#189f95]/15'
                          : 'border-[#2e2e2e] text-[#c7c7c7] hover:border-[#6e6e6e]'
                      }`}
                    >
                      Baseline ₹3,694/mo
                    </button>
                    <button
                      onClick={() => onApplyPreset(['canva-pro', 'fitness-app'])}
                      className={`px-3 py-1.5 rounded-[4px] text-xs border transition-colors cursor-pointer ${
                        cancelledIds.size === 2 && cancelledIds.has('canva-pro')
                          ? 'border-[#189f95] text-white bg-[#189f95]/15'
                          : 'border-[#2e2e2e] text-[#c7c7c7] hover:border-[#6e6e6e]'
                      }`}
                    >
                      Drop Unused (-₹799)
                    </button>
                    <button
                      onClick={() => onApplyPreset(['canva-pro', 'fitness-app', 'amazon-prime'])}
                      className={`px-3 py-1.5 rounded-[4px] text-xs border transition-colors cursor-pointer ${
                        cancelledIds.size === 3 && cancelledIds.has('amazon-prime')
                          ? 'border-[#189f95] text-white bg-[#189f95]/15'
                          : 'border-[#2e2e2e] text-[#c7c7c7] hover:border-[#6e6e6e]'
                      }`}
                    >
                      Copilot Target (-₹1,098)
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={() => scrollToSection('section-dashboard')}
                      className="stratzi-btn"
                    >
                      Explore live app <ArrowRight className="w-4 h-4 btn-arrow" />
                    </button>
                  </div>

                  {/* Signature Stratzi animated vertical hairline SCROLL cue */}
                  <div className="hidden sm:flex items-center gap-3 pt-3 text-[10px] tracking-[0.18em] uppercase text-[#6e6e6e]">
                    <span className="inline-block w-px h-8 bg-[#189f95] stratzi-scroll-cue" />
                    Scroll down to transition
                  </div>
                </motion.div>
              )}

              {stage === 'today' && (
                <motion.div
                  key="today"
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="stratzi-kicker">The problem today</div>
                  <h2 className="text-3xl sm:text-[46px] font-medium tracking-[-0.025em] leading-[1.06] text-white">
                    Eight subscriptions, scattered across four payment rails.
                  </h2>
                  <p className="text-[15px] sm:text-[16px] text-[#c7c7c7] leading-[1.6] max-w-lg">
                    A 21-year-old student with ₹8,000 monthly pocket money loses sight of combined renewals, misses free trial cutoffs, and keeps paying for apps never opened.
                  </p>
                  <div className="divide-y divide-[#222222] border-t border-b border-[#222222] max-w-lg">
                    <div className="py-3.5 flex items-center justify-between text-sm">
                      <span className="text-[#c7c7c7]">Monthly recurring spend</span>
                      <span className="font-mono-num font-semibold text-white">₹3,694 (46.2% of budget)</span>
                    </div>
                    <div className="py-3.5 flex items-center justify-between text-sm">
                      <span className="text-[#c7c7c7]">Annualised run-rate</span>
                      <span className="font-mono-num font-semibold text-white">₹44,328 / year</span>
                    </div>
                    <div className="py-3.5 flex items-center justify-between text-sm">
                      <span className="text-[#c7c7c7]">Never used (Canva Pro, Fitness)</span>
                      <span className="font-mono-num font-semibold text-[#189f95]">₹799/mo · ₹9,588/yr</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {stage === 'with' && (
                <motion.div
                  key="with"
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4"
                >
                  <div className="stratzi-tag stratzi-tag-teal">With SubSense</div>
                  <h2 className="text-2xl sm:text-[38px] font-medium tracking-[-0.025em] leading-[1.06] text-white">
                    Six deterministic modules around one ledger.
                  </h2>
                  <div className="border-t border-[#222222] max-w-xl">
                    {FEATURE_ACCORDION.map((item, idx) => {
                      const open = activeFeatureIdx === idx;
                      return (
                        <div key={item.num} className="stratzi-row">
                          <button
                            onClick={() => setActiveFeatureIdx(idx)}
                            className="w-full py-2.5 sm:py-3 flex items-center justify-between gap-3 text-left cursor-pointer group"
                          >
                            <div className="flex items-center gap-3.5">
                              <span className="text-[11px] font-medium tracking-[0.14em] text-[#189f95]">
                                {item.num}
                              </span>
                              <span className={`text-[14px] sm:text-[15px] font-medium transition-colors ${open ? 'text-white' : 'text-[#c7c7c7] group-hover:text-white'}`}>
                                {item.title}
                              </span>
                            </div>
                            {open ? (
                              <Minus className="w-3.5 h-3.5 text-[#189f95] shrink-0" />
                            ) : (
                              <Plus className="w-3.5 h-3.5 text-[#6e6e6e] shrink-0" />
                            )}
                          </button>
                          <div className="stratzi-accordion-body" data-open={open}>
                            <div className="stratzi-accordion-inner">
                              <p className="pb-3 pl-8 text-[13px] text-[#c7c7c7] leading-relaxed">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {stage === 'ecosystem' && (
                <motion.div
                  key="ecosystem"
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="stratzi-tag stratzi-tag-outline">The ecosystem</div>
                  <h2 className="text-3xl sm:text-[44px] font-medium tracking-[-0.025em] leading-[1.06] text-white">
                    Deterministic math inside. AI only explains.
                  </h2>
                  <p className="text-[15px] sm:text-[16px] text-[#c7c7c7] leading-[1.6] max-w-lg">
                    Payments from UPI AutoPay, cards, and Google Play flow into our rule-based engine, persist securely in Supabase PostgreSQL with RLS, and pass verified totals to the explainer layer.
                  </p>

                  <div className="space-y-5 pt-2 max-w-lg">
                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] uppercase tracking-[0.12em]">
                        <span className="text-[#6e6e6e]">Unverified manual tracking</span>
                        <span className="text-[#c7c7c7] font-mono-num">28%</span>
                      </div>
                      <div className="h-[4px] rounded-[2px] bg-[#222222] overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 1 }}
                          animate={{ scaleX: 0.28 }}
                          transition={{ duration: 1.8, ease: [0.2, 0.7, 0.2, 1] }}
                          style={{ transformOrigin: 'left' }}
                          className="h-full bg-[#6e6e6e]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] uppercase tracking-[0.12em]">
                        <span className="text-[#189f95]">Automated detection &amp; accuracy</span>
                        <span className="text-[#189f95] font-mono-num">95% / 0% math error</span>
                      </div>
                      <div className="h-[4px] rounded-[2px] bg-[#222222] overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0.08 }}
                          animate={{ scaleX: 0.95 }}
                          transition={{ duration: 2.0, ease: [0.2, 0.7, 0.2, 1] }}
                          style={{ transformOrigin: 'left' }}
                          className="h-full bg-[#189f95]"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {stage === 'privacy' && (
                <motion.div
                  key="privacy"
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <div className="stratzi-kicker">Security &amp; DPDP Act</div>
                  <h2 className="text-3xl sm:text-[44px] font-medium tracking-[-0.025em] leading-[1.06] text-white">
                    Inside your boundary. Never your bank credentials.
                  </h2>
                  <div className="border-t border-[#222222] divide-y divide-[#222222] text-sm max-w-lg">
                    {[
                      ['01', 'Zero passwords, OTPs, PINs, or full card numbers requested.'],
                      ['02', 'Raw CSV files discarded immediately after pattern processing.'],
                      ['03', 'Row-level security isolates every user record inside Supabase.'],
                      ['04', 'LLM receives only minimal computed fields — no identifiers.'],
                    ].map(([num, txt]) => (
                      <div key={num} className="py-3.5 flex items-start gap-3.5">
                        <span className="text-[11px] font-medium tracking-[0.14em] text-[#189f95] mt-0.5">{num}</span>
                        <span className="text-[#c7c7c7] leading-relaxed">{txt}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {stage === 'cta' && (
                <motion.div
                  key={`cta-${strikeKey}`}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5 max-w-2xl"
                >
                  <div className="stratzi-kicker justify-center">6-week MVP roadmap</div>
                  <h2 className="text-3xl sm:text-5xl xl:text-[56px] font-bold tracking-[-0.028em] leading-[1.05] text-white">
                    Turn <span className="stratzi-strike">hidden</span>{' '}
                    <span className="text-white">measurable</span> savings into habit.
                  </h2>
                  <p className="text-[15px] text-[#c7c7c7] leading-[1.6]">
                    Keep scrolling below to interact with the live deterministic Dashboard, 3D Pipeline &amp; AI Copilot, 3D Health Score Lab, PRD Blueprint, and Metrics.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      onClick={() => scrollToSection('section-dashboard')}
                      className="stratzi-btn"
                    >
                      Scroll to Live Dashboard <ArrowRight className="w-4 h-4 btn-arrow" />
                    </button>
                  </div>

                  <div className="pt-5 border-t border-[#222222] w-full flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-[#c7c7c7]">
                    <span className="inline-flex items-center gap-2"><GraduationCap className="w-4 h-4 text-[#189f95]" /> Students (18–24)</span>
                    <span className="inline-flex items-center gap-2"><Briefcase className="w-4 h-4 text-[#189f95]" /> Professionals</span>
                    <span className="inline-flex items-center gap-2"><Users className="w-4 h-4 text-[#189f95]" /> Families</span>
                    <span className="inline-flex items-center gap-2"><Laptop className="w-4 h-4 text-[#189f95]" /> Freelancers</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Horizontal Story Rail (live scroll-tracked!) */}
        <div className="relative z-20 border-t border-[#222222] bg-[#0a0a0a]/88 backdrop-blur-md">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-3 min-h-14 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {STORY_STAGES.map((item, idx) => {
              const isActive = item.id === stage;
              const isPast = idx < stageIndex;
              return (
                <div key={item.id} className="flex items-center flex-1 min-w-fit">
                  <button
                    onClick={() => scrollToStage(idx)}
                    className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer transition-colors group"
                  >
                    <span
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'bg-[#189f95] shadow-[0_0_0_4px_rgba(24,159,149,0.28)]'
                          : isPast
                          ? 'bg-[#189f95]/70'
                          : 'bg-[#2e2e2e] group-hover:bg-[#6e6e6e]'
                      }`}
                    />
                    <span className={isActive ? 'text-white' : 'text-[#6e6e6e] group-hover:text-[#c7c7c7]'}>
                      {item.label}
                    </span>
                  </button>
                  {idx < STORY_STAGES.length - 1 && (
                    <div className="hidden md:block flex-1 mx-4 h-px bg-[#222222] relative overflow-hidden">
                      <div
                        className="h-full bg-[#189f95] transition-all duration-300"
                        style={{
                          width: (() => {
                            const bounds = [0, 0.14, 0.30, 0.50, 0.68, 0.84, 1];
                            if (idx < stageIndex) return '100%';
                            if (isActive) {
                              const start = bounds[idx];
                              const end = bounds[idx + 1];
                              return `${Math.min(100, Math.max(0, ((progress - start) / (end - start)) * 100))}%`;
                            }
                            return '0%';
                          })(),
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {/* Subtle feathered bottom bridge so stage 06 dissolves smoothly into chapter 07 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-b from-transparent to-[#0a0a0a] z-10"
        />
      </div>
    </section>
  );
}
