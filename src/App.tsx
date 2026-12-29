import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import {
  INITIAL_SUBSCRIPTIONS,
  INITIAL_TRIALS,
  type SubscriptionItem,
  type FreeTrialItem,
} from './data/prdData';
import StratziScrollExperience, { STORY_STAGES } from './components/stratzi/StratziScrollExperience';
import DepthScrollShowcase from './components/stratzi/DepthScrollShowcase';
import StratziChapterTransition from './components/stratzi/StratziChapterTransition';
import StratziWorkspaceRail, { type WorkspaceChapter } from './components/stratzi/StratziWorkspaceRail';
import type { StratziStage } from './components/stratzi/StratziMorphCanvas';
import DashboardView from './components/views/DashboardView';
import ArchitectureView from './components/views/ArchitectureView';
import HealthLabView from './components/views/HealthLabView';
import BlueprintView from './components/views/BlueprintView';
import TrustMetricsView from './components/views/TrustMetricsView';

/** Signature 4-slash geometric brand mark inspired by Stratzi.ai */
function SubSenseMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 24" fill="none" className={className} aria-hidden="true">
      <path d="M4.5 18L9.5 6" stroke="#189f95" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M10 20L15.5 4" stroke="#21b3a8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M15.8 19L21 5" stroke="#189f95" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M21.2 16.5L24.5 8" stroke="#189f95" strokeOpacity="0.65" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

const DEEP_SECTIONS: WorkspaceChapter[] = [
  { id: 'section-dashboard', num: '07', label: 'Live Dashboard', shortLabel: 'Dashboard' },
  { id: 'section-architecture', num: '08', label: '3D Pipeline & AI', shortLabel: 'Pipeline' },
  { id: 'section-health', num: '09', label: 'Health Score Lab', shortLabel: 'Health Lab' },
  { id: 'section-blueprint', num: '10', label: 'PRD Blueprint', shortLabel: 'Blueprint' },
  { id: 'section-trust', num: '11', label: 'Metrics & Plans', shortLabel: 'Metrics' },
];

export default function App() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>(INITIAL_SUBSCRIPTIONS);
  const [cancelledIds, setCancelledIds] = useState<Set<string>>(new Set());
  const [trials, setTrials] = useState<FreeTrialItem[]>(INITIAL_TRIALS);

  // Scroll-driven dynamic navbar + workspace rail state (Stratzi.ai signature!)
  const [isScrolled, setIsScrolled] = useState(false);
  const [pageScrollPct, setPageScrollPct] = useState(0);
  const [activeStage, setActiveStage] = useState<StratziStage>('hero');
  const [depthChapter, setDepthChapter] = useState<{ num: string; label: string } | null>(null);
  const [deepSection, setDeepSection] = useState<{ id: string; num: string; label: string; progress: number } | null>(null);

  const handleStageChange = useCallback((stage: StratziStage) => {
    setActiveStage(stage);
  }, []);

  const handleDepthChange = useCallback((info: { num: string; label: string } | null) => {
    setDepthChapter(info);
  }, []);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setIsScrolled(y > 48);
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setPageScrollPct(Math.max(0, Math.min(100, (y / docHeight) * 100)));

      // Detect active chapter 07–11 and exact intra-chapter scroll progress [0..1]
      const anchor = window.innerHeight * 0.36;
      let found: { id: string; num: string; label: string; progress: number } | null = null;
      for (const sec of DEEP_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= anchor && r.bottom >= 80) {
          const prog = Math.max(0, Math.min(1, (anchor - r.top) / Math.max(1, r.height)));
          found = { id: sec.id, num: sec.num, label: sec.label, progress: prog };
        }
      }
      // Also activate rail slightly as chapter 07 enters view
      if (!found) {
        const firstEl = document.getElementById(DEEP_SECTIONS[0].id);
        if (firstEl) {
          const r = firstEl.getBoundingClientRect();
          if (r.top <= window.innerHeight * 0.65 && r.bottom > 0) {
            found = {
              id: DEEP_SECTIONS[0].id,
              num: DEEP_SECTIONS[0].num,
              label: DEEP_SECTIONS[0].label,
              progress: 0,
            };
          }
        }
      }
      setDeepSection(found);
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleToggleCancel = (id: string) => {
    setCancelledIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleApplyPreset = (ids: string[]) => {
    setCancelledIds(new Set(ids));
  };

  const handleAddSubscription = (sub: SubscriptionItem) => {
    setSubscriptions((prev) => [...prev, sub]);
  };

  const handleToggleEssential = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, essential: !s.essential } : s))
    );
  };

  const handleUpdateTrial = (id: string, status: FreeTrialItem['status']) => {
    setTrials((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const activeSpend = subscriptions
    .filter((s) => !cancelledIds.has(s.id))
    .reduce((sum, s) => sum + s.monthlyEquivalent, 0);

  const storyObj = STORY_STAGES.find((s) => s.id === activeStage) || STORY_STAGES[0];
  const currentChapter = deepSection || depthChapter || { num: storyObj.num, label: storyObj.label };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col relative">
      {/* Fixed Stratzi.ai 72px x 72px feathered hairline grid layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 stratzi-grid-bg stratzi-grid-mask z-0"
      />

      {/* Dynamic Scroll-Transforming Navbar (Stratzi.ai style — NO navigation tabs needed!) */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isScrolled
            ? 'bg-[#0a0a0ae8] backdrop-blur-md border-b border-[#222222]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-full flex items-center justify-between gap-4">
          {/* Left: Wordmark */}
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2.5 cursor-pointer shrink-0 group"
          >
            <SubSenseMark className="w-6 h-5 transition-transform duration-300 group-hover:scale-105" />
            <span className="text-[16px] font-semibold tracking-[-0.02em] text-white">
              SubSense<span className="text-[#189f95]">.ai</span>
            </span>
          </button>

          {/* Center: Dynamic chapter readout */}
          <div className="hidden sm:flex items-center justify-center min-w-[210px]">
            <AnimatePresence mode="wait">
              {isScrolled ? (
                <motion.div
                  key={`${currentChapter.num}-${currentChapter.label}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.16em]"
                >
                  <span className="text-[#189f95] font-mono-num">{currentChapter.num}</span>
                  <span className="w-4 h-px bg-[#2e2e2e]" />
                  <span className="text-white">{currentChapter.label}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#189f95] stratzi-pulse" />
                </motion.div>
              ) : (
                <motion.div
                  key="top-meta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[11px] uppercase tracking-[0.16em] text-[#6e6e6e]"
                >
                  India Subscription Intelligence · PRD v1.0
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Live spend readout & single clean scroll-action button */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden md:flex items-center gap-2 text-[12px] transition-opacity duration-300">
              <span className={`w-1.5 h-1.5 rounded-full bg-[#189f95] ${isScrolled ? 'opacity-100' : 'opacity-60'}`} />
              <span className="font-mono-num text-[#c7c7c7]">
                ₹{activeSpend.toLocaleString('en-IN')}/mo
              </span>
            </div>
            <button
              onClick={isScrolled && (deepSection || depthChapter) ? scrollToTop : () => scrollToId('depth-journey')}
              className={`h-9 px-4 rounded-[4px] text-[13px] font-medium flex items-center gap-1.5 transition-all duration-300 cursor-pointer ${
                isScrolled
                  ? 'bg-[#189f95] hover:bg-[#21b3a8] text-white'
                  : 'bg-transparent border border-[#2e2e2e] hover:border-[#189f95] text-white'
              }`}
            >
              {isScrolled && (deepSection || depthChapter) ? 'Back to top' : 'Live app'}
              {!(isScrolled && (deepSection || depthChapter)) && <ArrowDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Continuous hair-thin teal scroll-progress meter along navbar bottom edge */}
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-transparent pointer-events-none"
        >
          <div
            className="h-full bg-[#189f95] transition-[width] duration-75 ease-out"
            style={{ width: `${pageScrollPct}%`, opacity: isScrolled ? 1 : 0 }}
          />
        </div>
      </header>

      {/* PART 1: Pinned 620vh Stratzi.ai Scroll-Driven Morphing Stage (01–06) */}
      <StratziScrollExperience
        subscriptions={subscriptions}
        cancelledIds={cancelledIds}
        onApplyPreset={handleApplyPreset}
        onStageChange={handleStageChange}
      />

      {/* PART 2: Z-Axis Depth-Scroll Transition Stage (zee-x-fifa-case-study #timeline style) */}
      <DepthScrollShowcase
        subscriptions={subscriptions}
        cancelledIds={cancelledIds}
        trials={trials}
        onJumpToSection={scrollToId}
        onActiveChange={handleDepthChange}
      />

      {/* PART 3: Full Interactive Workspace Chapters (07–11) with Blur-to-Sharp & 3D Tilt */}
      <main className="relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-8 pt-6 pb-20">
        <StratziChapterTransition
          id="section-dashboard"
          num="07"
          label="Interactive MVP Workspace"
          watermark="DASHBOARD"
          subtitle="FR1–FR13 · Live Deterministic Math"
        >
          <DashboardView
            subscriptions={subscriptions}
            cancelledIds={cancelledIds}
            onToggleCancel={handleToggleCancel}
            onAddSubscription={handleAddSubscription}
            onToggleEssential={handleToggleEssential}
            trials={trials}
            onUpdateTrial={handleUpdateTrial}
          />
        </StratziChapterTransition>

        <StratziChapterTransition
          id="section-architecture"
          num="08"
          label="System Architecture & AI"
          watermark="PIPELINE"
          subtitle="Sections 9 & 11 · Deterministic vs AI Boundary"
        >
          <ArchitectureView
            subscriptions={subscriptions}
            cancelledIds={cancelledIds}
          />
        </StratziChapterTransition>

        <StratziChapterTransition
          id="section-health"
          num="09"
          label="Deterministic Scoring Simulator"
          watermark="HEALTH LAB"
          subtitle="FR14–FR17 · 3D Weighted Prism"
        >
          <HealthLabView subscriptions={subscriptions} />
        </StratziChapterTransition>

        <StratziChapterTransition
          id="section-blueprint"
          num="10"
          label="PRD Blueprint"
          watermark="BLUEPRINT"
          subtitle="Personas · MoSCoW · 6-Week Plan · FR1–FR22"
        >
          <BlueprintView />
        </StratziChapterTransition>

        <StratziChapterTransition
          id="section-trust"
          num="11"
          label="Metrics, Privacy & Plans"
          watermark="METRICS"
          subtitle="DPDP Act · North Star · Pricing Hypothesis"
        >
          <TrustMetricsView />
        </StratziChapterTransition>
      </main>

      {/* Matching Floating Bottom Chapter Rail (07–11) */}
      <StratziWorkspaceRail
        visible={Boolean(deepSection)}
        chapters={DEEP_SECTIONS}
        activeId={deepSection?.id || null}
        sectionProgress={deepSection?.progress || 0}
        onJump={scrollToId}
      />

      {/* Minimalist Stratzi-style Footer (extra bottom clearance for floating rail) */}
      <footer className="relative z-10 border-t border-[#222222] bg-[#0a0a0a] pt-10 pb-24 px-5 sm:px-8">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <button onClick={scrollToTop} className="flex items-center gap-2.5 cursor-pointer">
            <SubSenseMark className="w-5 h-4" />
            <span className="text-[14px] font-semibold text-white">
              SubSense<span className="text-[#189f95]">.ai</span>
            </span>
          </button>
          <div className="flex flex-wrap items-center gap-6 text-[12px] text-[#6e6e6e]">
            <span>PRD Draft v1.0 · 29 Dec 2026</span>
            <span>IIIT Nagpur Pilot, India</span>
          </div>
        </div>
        <div className="max-w-[1360px] mx-auto mt-4 text-[11px] text-[#3d3d3d]">
          Deterministic code calculates every number. AI only classifies, interprets and explains.
        </div>
      </footer>
    </div>
  );
}
