import { useState } from 'react';
import { Search, Users, CheckCircle2, CalendarDays } from 'lucide-react';
import {
  PERSONAS,
  ASSUMPTIONS,
  MOSCOW_SCOPE,
  FUNCTIONAL_REQUIREMENTS,
  DELIVERY_WEEKS,
} from '../../data/prdData';

export default function BlueprintView() {
  const [reqQuery, setReqQuery] = useState('');
  const [reqPriority, setReqPriority] = useState<'All' | 'Must' | 'Should'>('All');
  const [activeWeek, setActiveWeek] = useState<number>(1);

  const filteredReqs = FUNCTIONAL_REQUIREMENTS.filter((fr) => {
    const matchP = reqPriority === 'All' || fr.priority === reqPriority;
    const q = reqQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      fr.id.toLowerCase().includes(q) ||
      fr.text.toLowerCase().includes(q) ||
      fr.section.toLowerCase().includes(q);
    return matchP && matchQ;
  });

  const currentWeek = DELIVERY_WEEKS.find((w) => w.week === activeWeek) || DELIVERY_WEEKS[0];

  return (
    <div className="space-y-10">
      <div>
        <div className="text-xs uppercase tracking-wider text-[#189f95] font-semibold">
          Complete PRD Blueprint · Sections 4, 5, 6, 8 &amp; 16
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Personas, Scope, Requirements &amp; 6-Week Plan
        </h2>
      </div>

      {/* Personas */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#21b3a8]" />
          <h3 className="font-display text-lg font-semibold text-white">Target Users (Section 4)</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PERSONAS.map((p) => (
            <div
              key={p.title}
              className={`stratzi-panel stratzi-panel-hover rounded-[6px] p-5 space-y-3 ${
                p.mvp ? 'border-[#189f95]/30' : 'opacity-80'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-white">{p.title}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    p.mvp ? 'bg-[#189f95]/15 text-[#189f95]' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {p.mvp ? 'MVP' : 'Later'}
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono-num">Age {p.age}</div>
              <div className="text-xs space-y-1.5 text-slate-300">
                <div><span className="text-slate-500">Problem:</span> {p.problem}</div>
                <div><span className="text-slate-500">Need:</span> {p.need}</div>
              </div>
              <div className="text-[11px] text-[#21b3a8] pt-1 border-t border-white/8">{p.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Validation Assumptions */}
      <section className="stratzi-panel rounded-[6px] p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">
            Assumptions to Validate (Section 5)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Run a survey of 50–100 students and at least 10 interviews before building. If statement upload fails its pass mark, lead with manual entry.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ASSUMPTIONS.map((a) => (
            <div key={a.label} className="rounded-[4px] bg-white/[0.03] border border-white/8 p-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-white">{a.label}</span>
                <span className="font-mono-num font-bold text-[#189f95]">{a.target}</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#189f95] to-[#21b3a8]"
                  style={{ width: `${a.pct}%` }}
                />
              </div>
              <div className="text-xs text-slate-400">{a.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* MoSCoW Scope Matrix */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">MoSCoW Scope &amp; Priority (Section 6)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {MOSCOW_SCOPE.map((col) => (
            <div key={col.priority} className="stratzi-panel rounded-[6px] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span
                  className="font-display text-lg font-bold"
                  style={{ color: col.color }}
                >
                  {col.priority}
                </span>
                <span className="text-[10px] text-slate-400">{col.items.length} items</span>
              </div>
              <div className="text-xs text-slate-400 pb-2 border-b border-white/8">{col.reason}</div>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {col.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: col.color }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 6-Week Delivery Plan */}
      <section className="stratzi-panel rounded-[6px] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[#189f95]" />
          <h3 className="font-display text-lg font-semibold text-white">
            Interactive 6-Week Delivery Roadmap (Section 16)
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {DELIVERY_WEEKS.map((w) => {
            const active = w.week === activeWeek;
            return (
              <button
                key={w.week}
                onClick={() => setActiveWeek(w.week)}
                className={`p-3.5 rounded-[4px] border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#189f95]/15 border-[#189f95] text-white'
                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:border-white/25 hover:text-white'
                }`}
              >
                <div className="font-mono-num text-[11px] text-[#189f95]">Week {w.week}</div>
                <div className="text-xs font-semibold mt-1">{w.title}</div>
              </button>
            );
          })}
        </div>
        <div className="rounded-[4px] bg-white/[0.03] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-[#21b3a8] font-mono-num">WEEK {currentWeek.week} DELIVERABLES</div>
            <div className="text-base font-semibold text-white">{currentWeek.work}</div>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-[4px] bg-[#189f95]/12 border border-[#189f95]/35 text-xs text-[#189f95]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span><strong>Exit check:</strong> {currentWeek.exitCheck}</span>
          </div>
        </div>
      </section>

      {/* Searchable FR1–FR22 Explorer */}
      <section className="stratzi-panel rounded-[6px] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-white">
            Functional Requirements Explorer (FR1–FR22)
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={reqQuery}
                onChange={(e) => setReqQuery(e.target.value)}
                placeholder="Search FR or keyword..."
                className="pl-8 pr-3 py-1.5 rounded-[4px] bg-black/40 border border-white/12 text-xs text-white focus:border-[#189f95] outline-none"
              />
            </div>
            {(['All', 'Must', 'Should'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setReqPriority(p)}
                className={`px-3 py-1.5 rounded-[4px] text-xs border cursor-pointer ${
                  reqPriority === p
                    ? 'bg-[#189f95]/15 border-[#189f95]/50 text-[#189f95]'
                    : 'border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
          {filteredReqs.map((fr) => (
            <div key={fr.id} className="rounded-[4px] bg-white/[0.03] border border-white/8 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-num font-bold text-[#189f95]">{fr.id}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">{fr.section}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      fr.priority === 'Must'
                        ? 'bg-[#189f95]/15 text-[#189f95]'
                        : 'bg-[#21b3a8]/15 text-[#21b3a8]'
                    }`}
                  >
                    {fr.priority}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{fr.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
