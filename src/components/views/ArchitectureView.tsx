import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, ShieldCheck, Sparkles, Send, CheckCircle2, Cpu } from 'lucide-react';
import ArchitecturePipeline3D, { PIPELINE_NODES } from '../three/ArchitecturePipeline3D';
import type { SubscriptionItem } from '../../data/prdData';
import { AI_MATRIX, computeCostPerUse, computeHealthScore, MONTHLY_BUDGET } from '../../data/prdData';

interface Props {
  subscriptions: SubscriptionItem[];
  cancelledIds: Set<string>;
}

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  source?: string;
}

export default function ArchitectureView({ subscriptions, cancelledIds }: Props) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('detection');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Hi! I am the SubSense AI Copilot simulator. Per FR21, every figure below is computed by deterministic JavaScript functions — I only explain the computed data.',
      source: 'Backend Deterministic Engine · 0% Math Errors',
    },
  ]);

  const activeNode = PIPELINE_NODES.find((n) => n.id === selectedNodeId) || PIPELINE_NODES[0];

  const runPrompt = (promptText: string, mode: 'save1000' | 'unused' | 'duplicates' | 'budget') => {
    const activeSubs = subscriptions.filter((s) => !cancelledIds.has(s.id));
    const total = activeSubs.reduce((sum, s) => sum + s.monthlyEquivalent, 0);

    let reply = '';
    let source = '';

    if (mode === 'save1000') {
      const candidates = [...activeSubs]
        .filter((s) => !s.essential)
        .sort((a, b) => computeHealthScore(a, MONTHLY_BUDGET).total - computeHealthScore(b, MONTHLY_BUDGET).total);
      let acc = 0;
      const picked: SubscriptionItem[] = [];
      for (const c of candidates) {
        if (acc >= 1000) break;
        picked.push(c);
        acc += c.monthlyEquivalent;
      }
      reply =
        picked.length > 0
          ? `To free up at least ₹1,000/month, deterministic ranking suggests cancelling: ${picked
              .map((p) => `${p.name} (₹${p.monthlyEquivalent})`)
              .join(' + ')}. Total monthly saving = ₹${acc.toLocaleString('en-IN')} (₹${(
              acc * 12
            ).toLocaleString('en-IN')}/year).`
          : 'All eligible non-essential subscriptions are already cancelled!';
      source = 'FR20–FR21 Acceptance Function · rankByLowestHealthScore()';
    } else if (mode === 'unused') {
      const unused = activeSubs.filter((s) => s.usesIn30Days === 0);
      const sum = unused.reduce((a, b) => a + b.monthlyEquivalent, 0);
      reply =
        unused.length > 0
          ? `You have ${unused.length} unused subscriptions (0 uses in 30 days): ${unused
              .map((u) => `${u.name} (₹${u.monthlyEquivalent}/mo)`)
              .join(', ')}. Combined waste is ₹${sum}/month (₹${(sum * 12).toLocaleString('en-IN')}/year).`
          : 'Zero unused active subscriptions detected — great discipline!';
      source = 'SQL Query · WHERE uses_30d = 0 AND active = true';
    } else if (mode === 'duplicates') {
      const dupes = activeSubs.filter((s) => Boolean(s.overlapWith));
      reply =
        dupes.length >= 2
          ? `Overlap alert (FR17): ${dupes
              .map((d) => `${d.name} (₹${d.monthlyEquivalent}/mo, ${computeCostPerUse(d.monthlyEquivalent, d.usesIn30Days)})`)
              .join(' and ')} share music streaming benefits. Dropping one saves between ₹119 and ₹149/month.`
          : 'No overlapping active services remain.';
      source = 'Category Rule + Embedding Similarity Check';
    } else {
      const pct = ((total / MONTHLY_BUDGET) * 100).toFixed(1);
      reply = `Your current active spend is ₹${total.toLocaleString('en-IN')}/month (₹${(
        total * 12
      ).toLocaleString('en-IN')}/year), which is ${pct}% of your ₹${MONTHLY_BUDGET.toLocaleString(
        'en-IN'
      )} monthly budget. Remaining balance after subscriptions: ₹${(
        MONTHLY_BUDGET - total
      ).toLocaleString('en-IN')}.`;
      source = 'FR6 Deterministic Budget Function';
    }

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: promptText },
      { role: 'assistant', text: reply, source },
    ]);
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-wider text-[#21b3a8] font-semibold">
          PRD Sections 9 &amp; 11 · Technical Architecture
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          3D Pipeline &amp; Deterministic-AI Boundary
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Every financial calculation stays on the teal deterministic side. The translucent boundary plane isolates AI so it only classifies messy text, checks overlaps, and explains verified backend outputs.
        </p>
      </div>

      {/* 3D Pipeline Diagram */}
      <ArchitecturePipeline3D selectedNodeId={selectedNodeId} onSelectNode={setSelectedNodeId} />

      {/* Selected Node Detail Card */}
      <motion.div
        key={activeNode.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="stratzi-panel rounded-[6px] p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
      >
        <div className="md:col-span-4 space-y-2">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full font-medium border"
            style={{
              color: activeNode.hex,
              borderColor: `${activeNode.hex}44`,
              backgroundColor: `${activeNode.hex}18`,
            }}
          >
            {activeNode.layer === 'Deterministic' ? (
              <ShieldCheck className="w-3 h-3" />
            ) : activeNode.layer === 'AI-Assisted' ? (
              <Sparkles className="w-3 h-3" />
            ) : (
              <Cpu className="w-3 h-3" />
            )}
            {activeNode.layer}
          </span>
          <h3 className="font-display text-2xl font-bold text-white">{activeNode.label}</h3>
          <div className="text-xs font-mono-num text-slate-400">{activeNode.sublabel}</div>
        </div>
        <div className="md:col-span-8 space-y-2">
          <p className="text-sm text-slate-200 leading-relaxed">{activeNode.details}</p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs">
            <span className="text-slate-400">
              Stack: <span className="text-white">{activeNode.stack}</span>
            </span>
            <span className="text-slate-400">
              Covers: <span className="font-mono-num text-[#189f95]">{activeNode.frMapping}</span>
            </span>
          </div>
        </div>
      </motion.div>

      {/* Where AI is Used Matrix + Live Copilot Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 stratzi-panel rounded-[6px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-white">
              Where AI Is Used (Section 9)
            </h3>
            <span className="text-[11px] text-[#189f95]">Principle: AI never does math</span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {AI_MATRIX.map((row) => (
              <div key={row.task} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <div className="font-medium text-white">{row.task}</div>
                  <div className="text-xs text-slate-400">{row.method}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full border ${
                      row.layer === 'Deterministic'
                        ? 'bg-[#189f95]/12 border-[#189f95]/35 text-[#189f95]'
                        : 'bg-[#c7c7c7]/12 border-[#c7c7c7]/35 text-[#c7c7c7]'
                    }`}
                  >
                    {row.layer}
                  </span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">{row.guarantee}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Copilot Simulator (FR20–FR22) */}
        <div className="lg:col-span-5 stratzi-panel rounded-[6px] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[4px] bg-[#189f95]/15 border border-[#189f95]/35 flex items-center justify-center">
              <Bot className="w-4 h-4 text-[#189f95]" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                AI Copilot Simulator (FR20–FR22)
              </h3>
              <div className="text-[11px] text-slate-400">Live queries over your active state</div>
            </div>
          </div>

          <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-[4px] p-3 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#21b3a8]/15 border border-[#21b3a8]/30 text-white ml-8'
                    : 'bg-white/[0.04] border border-white/8 text-slate-200 mr-4'
                }`}
              >
                <div>{m.text}</div>
                {m.source && (
                  <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[#189f95] font-mono-num">
                    <CheckCircle2 className="w-3 h-3" /> {m.source}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Quick PRD Prompts</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Save ₹1,000/mo?', mode: 'save1000' as const },
                { label: 'Find unused apps', mode: 'unused' as const },
                { label: 'Check duplicates', mode: 'duplicates' as const },
                { label: 'Budget share?', mode: 'budget' as const },
              ].map((q) => (
                <button
                  key={q.mode}
                  onClick={() => runPrompt(q.label, q.mode)}
                  className="px-3 py-2 rounded-[4px] bg-white/[0.04] border border-white/10 text-xs text-slate-200 hover:border-[#189f95]/45 hover:text-[#189f95] flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>{q.label}</span>
                  <Send className="w-3 h-3 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
