import { useState } from 'react';
import { Copy, Calculator, Sparkles } from 'lucide-react';
import HealthScorePrism3D from '../three/HealthScorePrism3D';
import type { SubscriptionItem } from '../../data/prdData';
import { computeCostPerUse, computeHealthScore, MONTHLY_BUDGET } from '../../data/prdData';

interface Props {
  subscriptions: SubscriptionItem[];
}

export default function HealthLabView({ subscriptions }: Props) {
  const [selectedId, setSelectedId] = useState<string>('canva-pro');
  const activeSub = subscriptions.find((s) => s.id === selectedId) || subscriptions[0];

  const [uses, setUses] = useState(activeSub.usesIn30Days);
  const [valueRating, setValueRating] = useState(activeSub.valueRating);
  const [importanceRating, setImportanceRating] = useState(activeSub.importanceRating);
  const [uniqueness, setUniqueness] = useState(activeSub.uniquenessScore);
  const [price, setPrice] = useState(activeSub.monthlyEquivalent);

  const handleLoadSub = (sub: SubscriptionItem) => {
    setSelectedId(sub.id);
    setUses(sub.usesIn30Days);
    setValueRating(sub.valueRating);
    setImportanceRating(sub.importanceRating);
    setUniqueness(sub.uniquenessScore);
    setPrice(sub.monthlyEquivalent);
  };

  const result = computeHealthScore(
    {
      usesIn30Days: uses,
      maxExpectedUses: activeSub.maxExpectedUses,
      valueRating,
      importanceRating,
      uniquenessScore: uniqueness,
      monthlyEquivalent: price,
    },
    MONTHLY_BUDGET
  );

  const pillars = [
    { label: 'Usage', weight: '35%', value: result.components.usage, color: '#189f95' },
    { label: 'Value', weight: '25%', value: result.components.value, color: '#21b3a8' },
    { label: 'Importance', weight: '20%', value: result.components.importance, color: '#21b3a8' },
    { label: 'Uniqueness', weight: '10%', value: result.components.uniqueness, color: '#c7c7c7' },
    { label: 'Affordability', weight: '10%', value: result.components.affordability, color: '#189f95' },
  ];

  const costPerUse = computeCostPerUse(price, uses);
  const bandBg =
    result.band === 'Keep'
      ? 'bg-[#189f95]/15 text-[#189f95] border-[#189f95]/40'
      : result.band === 'Review'
      ? 'bg-[#c7c7c7]/15 text-[#c7c7c7] border-[#c7c7c7]/40'
      : 'bg-[#6e6e6e]/15 text-[#6e6e6e] border-[#6e6e6e]/40';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-[#189f95] font-semibold">
            PRD Section 8.5 · FR14–FR16 Interactive Simulator
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            3D Subscription Health Score Lab
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Pick any subscription below and tune its inputs to watch the 3D five-pillar prism morph in real time. Scores are weighted deterministically: 35% Usage · 25% Value · 20% Importance · 10% Uniqueness · 10% Affordability.
          </p>
        </div>
      </div>

      {/* Subscription Selector Chips */}
      <div className="flex flex-wrap gap-2">
        {subscriptions.map((s) => {
          const hs = computeHealthScore(s, MONTHLY_BUDGET);
          const isActive = s.id === selectedId;
          return (
            <button
              key={s.id}
              onClick={() => handleLoadSub(s)}
              className={`px-3.5 py-2 rounded-[4px] text-xs font-medium border transition-all cursor-pointer flex items-center gap-2 ${
                isActive
                  ? 'bg-[#189f95]/15 border-[#189f95] text-white shadow-[0_0_20px_rgba(16,229,163,0.18)]'
                  : 'stratzi-panel text-slate-300 hover:border-white/25'
              }`}
            >
              <span>{s.name}</span>
              <span className="font-mono-num text-[10px] opacity-75">{hs.total}</span>
            </button>
          );
        })}
      </div>

      {/* 3D Prism + Sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <HealthScorePrism3D pillars={pillars} totalScore={result.total} band={result.band} />

          {/* Duplicate Overlap & Annual Break-Even Callouts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="stratzi-panel rounded-[6px] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-[#c7c7c7] font-semibold">
                <Copy className="w-3.5 h-3.5" /> Duplicate Overlap Check (FR17)
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeSub.overlapWith
                  ? `${activeSub.name} overlaps with ${activeSub.overlapWith}. Uniqueness is penalized until you choose one primary app.`
                  : `No overlapping service detected in the ${activeSub.category} category.`}
              </p>
            </div>

            <div className="stratzi-panel rounded-[6px] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-[#21b3a8] font-semibold">
                <Calculator className="w-3.5 h-3.5" /> Cost Per Use (FR16)
              </div>
              <div className="font-mono-num text-xl font-bold text-white">{costPerUse}</div>
              <p className="text-[11px] text-slate-400">
                ₹{price}/mo ÷ {uses} uses {uses === 0 && '(explicitly shows “No usage”)'}
              </p>
            </div>
          </div>
        </div>

        {/* Live Sliders Panel */}
        <div className="lg:col-span-5 stratzi-panel rounded-[6px] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-white/8 pb-4">
            <div>
              <div className="text-xs text-slate-400">Simulating</div>
              <h3 className="font-display text-xl font-bold text-white">{activeSub.name}</h3>
            </div>
            <div className="text-right">
              <div className={`inline-flex px-3 py-1 rounded-full text-xs font-mono-num font-bold border ${bandBg}`}>
                {result.total} / 100 · {result.band === 'Consider cancelling' ? 'Cancel' : result.band}
              </div>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">Usage in 30 days <span className="text-slate-500">(35% weight)</span></span>
                <span className="font-mono-num text-[#189f95]">{uses} uses</span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                value={uses}
                onChange={(e) => setUses(Number(e.target.value))}
                className="mint-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">Value for money <span className="text-slate-500">(25% weight)</span></span>
                <span className="font-mono-num text-[#21b3a8]">{valueRating} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={valueRating}
                onChange={(e) => setValueRating(Number(e.target.value))}
                className="mint-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">Importance rating <span className="text-slate-500">(20% weight)</span></span>
                <span className="font-mono-num text-[#21b3a8]">{importanceRating} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={importanceRating}
                onChange={(e) => setImportanceRating(Number(e.target.value))}
                className="mint-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">Uniqueness <span className="text-slate-500">(10% weight)</span></span>
                <span className="font-mono-num text-[#c7c7c7]">{uniqueness} / 100</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={uniqueness}
                onChange={(e) => setUniqueness(Number(e.target.value))}
                className="mint-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">Monthly Price <span className="text-slate-500">(Affordability 10%)</span></span>
                <span className="font-mono-num text-white">₹{price}/mo ({((price / MONTHLY_BUDGET) * 100).toFixed(1)}% budget)</span>
              </div>
              <input
                type="range"
                min={49}
                max={2000}
                step={10}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="mint-slider w-full"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-[4px] bg-white/[0.03] border border-white/8 text-xs text-slate-300 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#189f95] shrink-0 mt-0.5" />
            <span>
              <strong>Band Rule (FR15):</strong> 70–100 = <strong>Keep</strong> · 30–69 = <strong>Review</strong> · 0–29 = <strong>Consider cancelling</strong>. Self-reported usage because bank transactions cannot show usage frequency.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
