import { useState } from 'react';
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
import StratziMorphCanvas, { type StratziStage } from '../stratzi/StratziMorphCanvas';
import type { SubscriptionItem } from '../../data/prdData';
import { MONTHLY_BUDGET } from '../../data/prdData';

interface Props {
  subscriptions: SubscriptionItem[];
  cancelledIds: Set<string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onApplyPreset: (ids: string[]) => void;
  onNavigate: (tab: string) => void;
}

const RAIL_STAGES: { id: StratziStage; label: string }[] = [
  { id: 'hero', label: 'Overview' },
  { id: 'today', label: 'Today' },
  { id: 'with', label: 'With SubSense' },
  { id: 'ecosystem', label: 'Ecosystem' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'cta', label: 'Roadmap' },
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

export default function OverviewView({
  subscriptions,
  cancelledIds,
  onApplyPreset,
  onNavigate,
}: Props) {
  const [stage, setStage] = useState<StratziStage>('hero');
  const [activeFeatureIdx, setActiveFeatureIdx] = useState<number>(1);

  const activeSubs = subscriptions.filter((s) => !cancelledIds.has(s.id));
  const monthlySpend = activeSubs.reduce((sum, s) => sum + s.monthlyEquivalent, 0);
  const annualSpend = monthlySpend * 12;
  const budgetPct = ((monthlySpend / MONTHLY_BUDGET) * 100).toFixed(1);
  const savedMonthly = subscriptions
    .filter((s) => cancelledIds.has(s.id))
    .reduce((sum, s) => sum + s.monthlyEquivalent, 0);

  const stageIndex = RAIL_STAGES.findIndex((s) => s.id === stage);

  return (
    <div className="space-y-12">
      {/* STRATZI.AI SIGNATURE INTERACTIVE MORPH STAGE */}
      <section className="relative min-h-[590px] lg:min-h-[630px] border border-[#222222] rounded-[6px] bg-[#060606]/90 overflow-hidden flex flex-col justify-between">
        {/* Faint oversized Stratzi-style background watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-12 right-5 font-bold uppercase tracking-[0.06em] text-[56px] sm:text-[92px] lg:text-[124px] leading-none text-white/[0.03] transition-all duration-700"
        >
          {WATERMARKS[stage]}
        </div>

        {/* Main 2-column split (morph canvas + editorial stage content) */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-center relative z-10">
          {/* Left half — Morphing Constellation Canvas */}
          <div className={`lg:col-span-6 h-[340px] sm:h-[430px] lg:h-[550px] relative ${stage === 'cta' ? 'lg:col-span-12 lg:h-[260px]' : ''}`}>
            <StratziMorphCanvas
              stage={stage}
              activeFeatureIdx={activeFeatureIdx}
              cancelledCount={cancelledIds.size}
            />
          </div>

          {/* Right half — Stage Copy & Interactive Controls */}
          <div className={`p-6 sm:p-10 lg:p-12 ${stage === 'cta' ? 'lg:col-span-12 text-center flex flex-col items-center pt-0' : 'lg:col-span-6'}`}>
            <AnimatePresence mode="wait">
              {stage === 'hero' && (
                <motion.div
                  key="hero"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="stratzi-tag">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#189f95] stratzi-pulse" />
                    Draft v1.0 · 29 Dec 2026
                  </div>

                  <h1 className="text-4xl sm:text-5xl xl:text-[62px] font-bold tracking-[-0.028em] leading-[1.03] text-white">
                    Every recurring rupee, seen &amp; explained.
                  </h1>

                  <p className="text-[16px] text-[#c7c7c7] leading-[1.55] max-w-lg">
                    SubSense AI brings UPI AutoPay, cards, and app stores into one deterministic workspace.{' '}
                    <span className="text-white font-medium">Code calculates every number.</span>{' '}
                    AI only classifies, interprets, and explains.
                  </p>

                  {/* Preset switches */}
                  <div className="flex flex-wrap gap-2 pt-1">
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
                    <button onClick={() => onNavigate('dashboard')} className="stratzi-btn">
                      Open Live Dashboard <ArrowRight className="w-4 h-4 btn-arrow" />
                    </button>
                    <button onClick={() => setStage('today')} className="stratzi-btn-ghost">
                      Walk the story <ArrowRight className="w-4 h-4 btn-arrow" />
                    </button>
                  </div>

                  {/* Subtle Stratzi scroll cue */}
                  <div className="hidden sm:flex items-center gap-3 pt-4 text-[10px] tracking-[0.16em] uppercase text-[#6e6e6e]">
                    <span className="inline-block w-px h-7 bg-[#189f95] stratzi-scroll-cue" />
                    Select a stage below to morph the diagram
                  </div>
                </motion.div>
              )}

              {stage === 'today' && (
                <motion.div
                  key="today"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="stratzi-kicker">The problem today</div>
                  <h2 className="text-3xl sm:text-[42px] font-medium tracking-[-0.025em] leading-[1.06] text-white">
                    Eight subscriptions, scattered across four payment rails.
                  </h2>
                  <p className="text-[15px] text-[#c7c7c7] leading-[1.6]">
                    A 21-year-old student with ₹8,000 monthly pocket money loses sight of combined renewals, misses free trial cutoffs, and keeps paying for apps never opened.
                  </p>
                  <div className="divide-y divide-[#222222] border-t border-b border-[#222222]">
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
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4"
                >
                  <div className="stratzi-tag stratzi-tag-teal">With SubSense</div>
                  <h2 className="text-2xl sm:text-[34px] font-medium tracking-[-0.025em] leading-[1.08] text-white">
                    Six deterministic modules around one ledger.
                  </h2>
                  <div className="border-t border-[#222222]">
                    {FEATURE_ACCORDION.map((item, idx) => {
                      const open = activeFeatureIdx === idx;
                      return (
                        <div key={item.num} className="stratzi-row">
                          <button
                            onClick={() => setActiveFeatureIdx(idx)}
                            className="w-full py-3 flex items-center justify-between gap-3 text-left cursor-pointer group"
                          >
                            <div className="flex items-center gap-3.5">
                              <span className="text-[11px] font-medium tracking-[0.14em] text-[#189f95]">
                                {item.num}
                              </span>
                              <span className={`text-[15px] font-medium transition-colors ${open ? 'text-white' : 'text-[#c7c7c7] group-hover:text-white'}`}>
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
                              <p className="pb-3.5 pl-8 text-[13px] text-[#c7c7c7] leading-relaxed">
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
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="stratzi-tag stratzi-tag-outline">The ecosystem</div>
                  <h2 className="text-3xl sm:text-[40px] font-medium tracking-[-0.025em] leading-[1.06] text-white">
                    Deterministic math inside. AI only explains.
                  </h2>
                  <p className="text-[15px] text-[#c7c7c7] leading-[1.6]">
                    Payments from UPI AutoPay, cards, and Google Play flow into our rule-based engine, persist securely in Supabase PostgreSQL with RLS, and pass verified totals to the explainer layer.
                  </p>

                  {/* Stratzi-style animated workload progress meters */}
                  <div className="space-y-5 pt-2">
                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] uppercase tracking-[0.12em]">
                        <span className="text-[#6e6e6e]">Unverified manual tracking</span>
                        <span className="text-[#c7c7c7] font-mono-num">28%</span>
                      </div>
                      <div className="h-[4px] rounded-[2px] bg-[#222222] overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 1 }}
                          animate={{ scaleX: 0.28 }}
                          transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }}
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
                          transition={{ duration: 1.8, ease: [0.2, 0.7, 0.2, 1] }}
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
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <div className="stratzi-kicker">Security &amp; DPDP Act</div>
                  <h2 className="text-3xl sm:text-[40px] font-medium tracking-[-0.025em] leading-[1.06] text-white">
                    Inside your boundary. Never your bank credentials.
                  </h2>
                  <div className="border-t border-[#222222] divide-y divide-[#222222] text-sm">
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
                  key="cta"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5 max-w-2xl"
                >
                  <div className="stratzi-kicker justify-center">6-week MVP roadmap</div>
                  <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.028em] leading-[1.05] text-white">
                    Turn <span className="stratzi-strike">hidden</span>{' '}
                    <span className="text-white">measurable</span> savings into habit.
                  </h2>
                  <p className="text-[15px] text-[#c7c7c7] leading-[1.6]">
                    Built for IIIT Nagpur validation first, expanding across India for students, young professionals, families, and freelancers.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button onClick={() => onNavigate('dashboard')} className="stratzi-btn">
                      Open Live Dashboard <ArrowRight className="w-4 h-4 btn-arrow" />
                    </button>
                    <button onClick={() => onNavigate('blueprint')} className="stratzi-btn-ghost">
                      View 6-Week Plan
                    </button>
                  </div>

                  {/* Minimalist 4 teal line-icons mirroring Stratzi's footer industries row */}
                  <div className="pt-6 border-t border-[#222222] w-full flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-[#c7c7c7]">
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

        {/* STRATZI.AI SIGNATURE BOTTOM HORIZONTAL STORY RAIL */}
        <div className="relative z-20 border-t border-[#222222] bg-[#0a0a0a]/90 px-4 sm:px-8 py-3 min-h-14 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {RAIL_STAGES.map((item, idx) => {
            const isActive = item.id === stage;
            const isPast = idx < stageIndex;
            return (
              <div key={item.id} className="flex items-center flex-1 min-w-fit">
                <button
                  onClick={() => setStage(item.id)}
                  className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer transition-colors group"
                >
                  <span
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'bg-[#189f95] shadow-[0_0_0_4px_rgba(24,159,149,0.28)]'
                        : isPast
                        ? 'bg-[#189f95]/65'
                        : 'bg-[#2e2e2e] group-hover:bg-[#6e6e6e]'
                    }`}
                  />
                  <span className={isActive ? 'text-white' : 'text-[#6e6e6e] group-hover:text-[#c7c7c7]'}>
                    {item.label}
                  </span>
                </button>
                {idx < RAIL_STAGES.length - 1 && (
                  <div className="hidden sm:block flex-1 mx-4 h-px bg-[#222222] relative overflow-hidden">
                    <div
                      className="h-full bg-[#189f95] transition-all duration-500"
                      style={{ width: idx < stageIndex ? '100%' : '0%' }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Architectural Hairline KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#222222] rounded-[6px] divide-y sm:divide-y-0 sm:divide-x divide-[#222222] bg-[#0e0e0e]/85">
        {[
          { k: '01', label: 'Monthly Spend', val: `₹${monthlySpend.toLocaleString('en-IN')}`, sub: `${budgetPct}% of ₹8,000 budget` },
          { k: '02', label: 'Annual Run-Rate', val: `₹${annualSpend.toLocaleString('en-IN')}`, sub: `${activeSubs.length} of ${subscriptions.length} active` },
          { k: '03', label: 'Never Used Waste', val: '₹799/mo', sub: 'Canva Pro + Fitness · ₹9,588/yr' },
          { k: '04', label: 'Claimed Savings', val: `₹${savedMonthly.toLocaleString('en-IN')}/mo`, sub: `₹${(savedMonthly * 12).toLocaleString('en-IN')} / yr freed`, accent: true },
        ].map((item) => (
          <div key={item.k} className="p-6 space-y-2">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em]">
              <span className="text-[#6e6e6e]">{item.label}</span>
              <span className="text-[#189f95]">{item.k}</span>
            </div>
            <div className={`text-3xl font-medium font-mono-num tracking-tight ${item.accent ? 'text-[#189f95]' : 'text-white'}`}>
              {item.val}
            </div>
            <div className="text-xs text-[#6e6e6e]">{item.sub}</div>
          </div>
        ))}
      </section>

      {/* Architectural 3-column Problem / Goals / Non-Goals */}
      <section className="grid grid-cols-1 lg:grid-cols-3 border border-[#222222] rounded-[6px] divide-y lg:divide-y-0 lg:divide-x divide-[#222222] bg-[#0e0e0e]/75">
        <div className="p-7 space-y-4">
          <div className="stratzi-kicker">Problem</div>
          <h3 className="text-xl font-medium text-white">Fragmented Silent Drains</h3>
          <p className="text-sm text-[#c7c7c7] leading-relaxed">
            Subscriptions scatter across UPI AutoPay, cards, and app stores. Students lose sight of combined costs, miss trials, and pay for forgotten services.
          </p>
        </div>

        <div className="p-7 space-y-4">
          <div className="stratzi-kicker">Goals</div>
          <h3 className="text-xl font-medium text-white">Visibility → First Saving</h3>
          <ul className="space-y-2.5 text-sm text-[#c7c7c7]">
            <li className="flex gap-2.5"><span className="text-[#189f95]">01</span> Total monthly &amp; annual spend in session one.</li>
            <li className="flex gap-2.5"><span className="text-[#189f95]">02</span> Act on unused subs &amp; avoid unwanted renewals.</li>
            <li className="flex gap-2.5"><span className="text-[#189f95]">03</span> Every suggestion states its reason &amp; ₹ saved.</li>
          </ul>
        </div>

        <div className="p-7 space-y-4">
          <div className="stratzi-kicker">Non-Goals</div>
          <h3 className="text-xl font-medium text-white">Zero Risky Access</h3>
          <ul className="space-y-2.5 text-sm text-[#c7c7c7]">
            <li className="flex gap-2.5"><span className="text-[#6e6e6e]">—</span> No bank credentials or UPI mandate control.</li>
            <li className="flex gap-2.5"><span className="text-[#6e6e6e]">—</span> No automatic cancellation or negotiation.</li>
            <li className="flex gap-2.5"><span className="text-[#6e6e6e]">—</span> No email integration or receipt OCR in MVP.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
