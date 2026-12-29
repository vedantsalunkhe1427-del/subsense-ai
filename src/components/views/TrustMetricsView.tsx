import {
  ShieldCheck,
  Target,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Trophy,
} from 'lucide-react';
import {
  SUCCESS_METRICS,
  PRICING_PLANS,
  COMPETITORS,
  PRIVACY_RULES,
  RISKS,
  OPEN_QUESTIONS,
} from '../../data/prdData';

export default function TrustMetricsView() {
  return (
    <div className="space-y-10">
      <div>
        <div className="text-xs uppercase tracking-wider text-[#189f95] font-semibold">
          PRD Sections 12–18 · Trust, Viability &amp; Market
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Success Metrics, Privacy, Pricing &amp; Risks
        </h2>
      </div>

      {/* North Star Metric Banner */}
      <section className="stratzi-panel rounded-[6px] p-6 border-[#189f95]/30 bg-gradient-to-r from-[#189f95]/10 via-transparent to-[#21b3a8]/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#189f95]">
              <Trophy className="w-4 h-4" /> NORTH STAR METRIC (SECTION 13)
            </div>
            <h3 className="font-display text-2xl font-bold text-white">
              Monthly Verified Savings per Active User
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Total verified monthly savings ÷ monthly active users. Reported separately from{' '}
              <strong className="text-white">claimed savings</strong> (user marks cancelled) — a saving becomes{' '}
              <strong className="text-[#189f95]">verified</strong> when a later statement covering the next billing date shows no charge or a lower charge.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-[4px] bg-black/40 border border-white/10 p-4 text-center">
              <div className="font-mono-num text-3xl font-bold text-[#189f95]">₹300</div>
              <div className="text-[11px] text-slate-400 mt-1">Target / user / mo</div>
            </div>
            <div className="rounded-[4px] bg-black/40 border border-white/10 p-4 text-center">
              <div className="font-mono-num text-3xl font-bold text-[#21b3a8]">0%</div>
              <div className="text-[11px] text-slate-400 mt-1">Wrong calculations</div>
            </div>
          </div>
        </div>
      </section>

      {/* Success Metric Bars */}
      <section className="stratzi-panel rounded-[6px] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-[#21b3a8]" />
          <h3 className="font-display text-lg font-semibold text-white">Proposed Success Targets</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SUCCESS_METRICS.map((m) => (
            <div key={m.metric} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{m.metric}</span>
                <span className="font-mono-num font-bold text-white">{m.target}</span>
              </div>
              <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${m.score}%`, backgroundColor: m.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Business Model (Section 14) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-white">
            Business Model Hypothesis (Section 14)
          </h3>
          <span className="text-xs text-slate-400">Payments not built in MVP · Prove savings on Free first</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`stratzi-panel stratzi-panel-hover rounded-[6px] p-6 flex flex-col justify-between gap-5 ${
                plan.highlight ? 'border-[#189f95]/55 shadow-[0_0_40px_rgba(16,229,163,0.12)]' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-bold text-white">{plan.name}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      plan.highlight
                        ? 'bg-[#189f95]/15 text-[#189f95]'
                        : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-mono-num text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-xs text-slate-400">{plan.period}</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-white/8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#189f95] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Competition Matrix & Privacy Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 stratzi-panel rounded-[6px] p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">
            Competition Landscape (Section 15)
          </h3>
          <div className="divide-y divide-white/[0.06] text-xs">
            {COMPETITORS.map((c) => (
              <div key={c.name} className="py-3 grid grid-cols-12 gap-3 items-center">
                <div className="col-span-4 font-semibold text-white">{c.name}</div>
                <div className="col-span-4 text-slate-300">{c.area}</div>
                <div className="col-span-4 text-[#c7c7c7]">{c.indiaGap}</div>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-[4px] bg-white/[0.03] border border-white/8 text-[11px] text-slate-400">
            Proposed positioning: India-focused manager combining detection, usage analysis, renewals &amp; explainable savings. Treat as unproven until research is complete.
          </div>
        </div>

        <div className="lg:col-span-5 stratzi-panel rounded-[6px] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#189f95]" />
            <h3 className="font-display text-lg font-semibold text-white">
              Privacy &amp; DPDP Act (Section 12)
            </h3>
          </div>
          <ul className="space-y-3 text-xs text-slate-300">
            {PRIVACY_RULES.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#189f95] shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Risks & Open Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="stratzi-panel rounded-[6px] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#c7c7c7]" />
            <h3 className="font-display text-lg font-semibold text-white">Risks &amp; Mitigations (Section 17)</h3>
          </div>
          <div className="space-y-3">
            {RISKS.map((r) => (
              <div key={r.risk} className="rounded-[4px] bg-white/[0.03] border border-white/8 p-3.5 text-xs space-y-1">
                <div className="font-semibold text-white">{r.risk}</div>
                <div className="text-[#189f95]">↳ {r.mitigation}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="stratzi-panel rounded-[6px] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#21b3a8]" />
            <h3 className="font-display text-lg font-semibold text-white">Open Questions (Section 18)</h3>
          </div>
          <ul className="space-y-3">
            {OPEN_QUESTIONS.map((q, i) => (
              <li
                key={q}
                className="rounded-[4px] bg-white/[0.03] border border-white/8 p-3.5 text-xs text-slate-200 flex items-start gap-3"
              >
                <span className="font-mono-num text-[#21b3a8] font-bold">Q{i + 1}</span>
                <span className="leading-relaxed">{q}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
