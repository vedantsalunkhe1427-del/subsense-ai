import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  Plus,
  Upload,
  Shield,
  ExternalLink,
  X,
  CheckCircle2,
  AlertCircle,
  Bell,
  Copy,
  TrendingUp,
  RotateCcw,
} from 'lucide-react';
import SpendLandscape3D from '../three/SpendLandscape3D';
import type { SubscriptionItem, FreeTrialItem } from '../../data/prdData';
import {
  computeCostPerUse,
  computeHealthScore,
  MONTHLY_BUDGET,
  SAMPLE_CSV_DETECTION,
} from '../../data/prdData';

interface Props {
  subscriptions: SubscriptionItem[];
  cancelledIds: Set<string>;
  onToggleCancel: (id: string) => void;
  onAddSubscription: (sub: SubscriptionItem) => void;
  onToggleEssential: (id: string) => void;
  trials: FreeTrialItem[];
  onUpdateTrial: (id: string, status: FreeTrialItem['status']) => void;
}

export default function DashboardView({
  subscriptions,
  cancelledIds,
  onToggleCancel,
  onAddSubscription,
  onToggleEssential,
  trials,
  onUpdateTrial,
}: Props) {
  const [filter, setFilter] = useState<'All' | 'Keep' | 'Review' | 'Consider cancelling'>('All');
  const [activeDrawer, setActiveDrawer] = useState<SubscriptionItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvConfirmed, setCsvConfirmed] = useState(false);
  const [leadDays, setLeadDays] = useState(3);

  // Manual entry form state (FR1)
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('199');
  const [newCycle, setNewCycle] = useState<'Monthly' | 'Quarterly' | 'Annual'>('Monthly');
  const [newCategory, setNewCategory] = useState<SubscriptionItem['category']>('Entertainment');
  const [newMethod, setNewMethod] = useState<SubscriptionItem['paymentMethod']>('UPI AutoPay');

  const activeSubs = useMemo(
    () => subscriptions.filter((s) => !cancelledIds.has(s.id)),
    [subscriptions, cancelledIds]
  );

  const monthlyTotal = activeSubs.reduce((a, b) => a + b.monthlyEquivalent, 0);
  const annualTotal = monthlyTotal * 12;
  const budgetShare = (monthlyTotal / MONTHLY_BUDGET) * 100;
  const savedMonthly = subscriptions
    .filter((s) => cancelledIds.has(s.id))
    .reduce((a, b) => a + b.monthlyEquivalent, 0);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    activeSubs.forEach((s) => {
      map.set(s.category, (map.get(s.category) || 0) + s.monthlyEquivalent);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [activeSubs]);

  const filteredSubs = subscriptions.filter((s) => {
    if (filter === 'All') return true;
    return computeHealthScore(s, MONTHLY_BUDGET).band === filter;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = Number(newAmount);
    if (!newName.trim() || !raw || raw <= 0) return;
    const eq =
      newCycle === 'Annual'
        ? Math.round(raw / 12)
        : newCycle === 'Quarterly'
        ? Math.round(raw / 3)
        : raw;

    onAddSubscription({
      id: `custom-${Date.now()}`,
      name: newName.trim(),
      vendorHint: newName.trim().toUpperCase(),
      category: newCategory,
      paymentMethod: newMethod,
      billingCycle: newCycle,
      rawPrice: raw,
      monthlyEquivalent: eq,
      nextRenewalDate: '2027-01-28',
      usesIn30Days: 6,
      maxExpectedUses: 15,
      valueRating: 3,
      importanceRating: 3,
      uniquenessScore: 75,
      essential: false,
      cancelUrl: 'https://www.google.com/search?q=cancel+' + encodeURIComponent(newName.trim()),
      cancelSteps: ['Open official billing settings for ' + newName.trim(), 'Turn off auto-renew and confirm.'],
      lastVerified: '2026-12-29',
      color: '#21b3a8',
      recommendationReason: 'Manually added via FR1 form. Rate usage after 30 days for health score.',
    });
    setNewName('');
    setNewAmount('199');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-[#189f95] font-semibold">
            Live Deterministic MVP Dashboard
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Student Subscription Command Center
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowCsvModal(true)}
            className="px-4 py-2 rounded-[4px] stratzi-panel text-xs font-medium text-slate-200 hover:border-[#21b3a8]/50 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#21b3a8]" /> Test CSV Detector (FR2–FR5)
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-[4px] bg-[#189f95] text-white text-xs font-semibold hover:bg-[#21b3a8] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Manual Entry (FR1)
          </button>
        </div>
      </div>

      {/* KPI Strip + Budget Progress */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="stratzi-panel rounded-[6px] p-4">
          <div className="text-xs text-slate-400">Active Monthly Spend</div>
          <div className="font-mono-num text-2xl font-bold text-white mt-1">
            ₹{monthlyTotal.toLocaleString('en-IN')}
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              animate={{
                width: `${Math.min(100, budgetShare)}%`,
                backgroundColor: budgetShare > 40 ? '#c7c7c7' : '#189f95',
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5 font-mono-num">
            {budgetShare.toFixed(1)}% of ₹{MONTHLY_BUDGET.toLocaleString('en-IN')} budget
          </div>
        </div>

        <div className="stratzi-panel rounded-[6px] p-4">
          <div className="text-xs text-slate-400">Annual Equivalent (FR7)</div>
          <div className="font-mono-num text-2xl font-bold text-[#21b3a8] mt-1">
            ₹{annualTotal.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            {activeSubs.length} active · {cancelledIds.size} cancelled
          </div>
        </div>

        <div className="stratzi-panel rounded-[6px] p-4">
          <div className="text-xs text-slate-400">Claimed Monthly Savings</div>
          <div className="font-mono-num text-2xl font-bold text-[#189f95] mt-1">
            ₹{savedMonthly.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#189f95]/80 mt-2 font-mono-num">
            ₹{(savedMonthly * 12).toLocaleString('en-IN')} / year freed up
          </div>
        </div>

        <div className="stratzi-panel rounded-[6px] p-4 flex flex-col justify-between">
          <div className="text-xs text-slate-400">Reminder Lead Time (FR8)</div>
          <div className="flex items-center justify-between mt-1">
            <span className="font-mono-num text-2xl font-bold text-white">{leadDays} days</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#21b3a8]/15 text-[#21b3a8]">IST</span>
          </div>
          <input
            type="range"
            min={1}
            max={7}
            value={leadDays}
            onChange={(e) => setLeadDays(Number(e.target.value))}
            className="mint-slider w-full mt-2"
          />
        </div>
      </div>

      {/* 3D Spend Terrain + Category Breakdown Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <SpendLandscape3D subscriptions={subscriptions} cancelledIds={cancelledIds} />
        </div>
        <div className="lg:col-span-5 stratzi-panel rounded-[6px] p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
              FR7 Breakdown
            </div>
            <h3 className="font-display text-lg font-semibold text-white">Spend by Category</h3>
          </div>
          <div className="h-[205px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={108}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#111111',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(v: unknown) => [`₹${Number(v)}/mo`, 'Spend']}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={16}>
                  {categoryData.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={idx % 2 === 0 ? '#189f95' : '#21b3a8'}
                      fillOpacity={0.85}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subscriptions Table + Filter Pills */}
      <div className="stratzi-panel rounded-[6px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-white">
            Active &amp; Reviewed Subscriptions ({filteredSubs.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Keep', 'Review', 'Consider cancelling'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  filter === tab
                    ? 'bg-[#189f95]/15 border-[#189f95]/50 text-[#189f95]'
                    : 'border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/8 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-4">Service</th>
                <th className="py-2.5 px-3">Monthly Eq.</th>
                <th className="py-2.5 px-3">Cost / Use</th>
                <th className="py-2.5 px-3">Health Score</th>
                <th className="py-2.5 px-3">Signals</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {filteredSubs.map((sub) => {
                const isCancelled = cancelledIds.has(sub.id);
                const hs = computeHealthScore(sub, MONTHLY_BUDGET);
                const badgeClass =
                  hs.band === 'Keep'
                    ? 'text-[#189f95] bg-[#189f95]/12 border-[#189f95]/30'
                    : hs.band === 'Review'
                    ? 'text-[#c7c7c7] bg-[#c7c7c7]/12 border-[#c7c7c7]/30'
                    : 'text-[#6e6e6e] bg-[#6e6e6e]/12 border-[#6e6e6e]/30';
                return (
                  <tr
                    key={sub.id}
                    className={`transition-opacity ${isCancelled ? 'opacity-45' : 'hover:bg-white/[0.02]'}`}
                  >
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-white flex items-center gap-2">
                        <span className={isCancelled ? 'line-through text-slate-400' : ''}>
                          {sub.name}
                        </span>
                        {sub.essential && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-[#21b3a8]/15 text-[#21b3a8]">
                            <Shield className="w-2.5 h-2.5" /> Essential
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {sub.paymentMethod} · {sub.billingCycle}
                        {sub.billingCycle !== 'Monthly' && ` (₹${sub.rawPrice}/${sub.billingCycle.toLowerCase()})`}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono-num font-semibold text-white">
                      ₹{sub.monthlyEquivalent}
                    </td>
                    <td className="py-3.5 px-3 font-mono-num text-xs text-slate-300">
                      {computeCostPerUse(sub.monthlyEquivalent, sub.usesIn30Days)}
                      <div className="text-[10px] text-slate-500">{sub.usesIn30Days} uses/30d</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono-num border ${badgeClass}`}>
                        {hs.total} · {hs.band === 'Consider cancelling' ? 'Cancel' : hs.band}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-1.5">
                        {sub.overlapWith && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#c7c7c7]/10 text-[#c7c7c7] border border-[#c7c7c7]/25">
                            <Copy className="w-2.5 h-2.5" /> Overlap
                          </span>
                        )}
                        {sub.lastPriceChange && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#6e6e6e]/10 text-[#6e6e6e] border border-[#6e6e6e]/25">
                            <TrendingUp className="w-2.5 h-2.5" /> ₹{sub.lastPriceChange.from}→₹{sub.lastPriceChange.to}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => setActiveDrawer(sub)}
                        className="px-2.5 py-1.5 rounded-lg text-xs text-slate-300 border border-white/10 hover:border-white/25 transition-colors cursor-pointer"
                      >
                        Steps
                      </button>
                      <button
                        disabled={sub.essential && !isCancelled}
                        onClick={() => onToggleCancel(sub.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          sub.essential && !isCancelled
                            ? 'opacity-40 cursor-not-allowed border border-white/10 text-slate-400'
                            : isCancelled
                            ? 'bg-[#189f95]/15 text-[#189f95] border border-[#189f95]/30 hover:bg-[#189f95]/25'
                            : 'bg-[#6e6e6e]/12 text-[#6e6e6e] border border-[#6e6e6e]/30 hover:bg-[#6e6e6e]/25'
                        }`}
                      >
                        {isCancelled ? (
                          <span className="inline-flex items-center gap-1">
                            <RotateCcw className="w-3 h-3" /> Restore
                          </span>
                        ) : (
                          'Cancel'
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming Free Trials & IST Reminders (FR8–FR10) */}
      <div className="stratzi-panel rounded-[6px] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#c7c7c7]" />
            <h3 className="font-display text-lg font-semibold text-white">
              Active Free Trials &amp; IST Renewal Queue (FR10)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">Sent once per due item · Indian Standard Time</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trials.map((trial) => (
            <div
              key={trial.id}
              className="rounded-[4px] bg-white/[0.03] border border-white/8 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-white flex items-center gap-2">
                    {trial.name}
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        trial.status === 'Cancelled'
                          ? 'bg-[#189f95]/15 text-[#189f95]'
                          : trial.status === 'Snoozed'
                          ? 'bg-[#21b3a8]/15 text-[#21b3a8]'
                          : 'bg-[#c7c7c7]/15 text-[#c7c7c7]'
                      }`}
                    >
                      {trial.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Ends {trial.endDate} ({trial.daysLeft}d left) · {trial.paymentMethod}
                  </div>
                </div>
                <div className="text-right font-mono-num">
                  <div className="text-sm font-bold text-white">₹{trial.postTrialPrice}</div>
                  <div className="text-[10px] text-slate-500">/{trial.cycle.toLowerCase()}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onUpdateTrial(trial.id, 'Snoozed')}
                  className="px-3 py-1 rounded-lg text-xs border border-white/10 text-slate-300 hover:border-[#21b3a8]/40 cursor-pointer"
                >
                  Snooze
                </button>
                <button
                  onClick={() => onUpdateTrial(trial.id, 'Cancelled')}
                  className="px-3 py-1 rounded-lg text-xs bg-[#189f95]/15 border border-[#189f95]/40 text-[#189f95] cursor-pointer"
                >
                  Mark Cancelled
                </button>
                {trial.status !== 'Active' && (
                  <button
                    onClick={() => onUpdateTrial(trial.id, 'Active')}
                    className="px-3 py-1 rounded-lg text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cancellation Steps Drawer (FR12 + FR13) */}
      <AnimatePresence>
        {activeDrawer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveDrawer(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="stratzi-panel rounded-[6px] p-6 max-w-lg w-full space-y-5 border-white/15"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#189f95] font-semibold">
                    FR12 Cancellation Guide
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mt-0.5">
                    {activeDrawer.name}
                  </h3>
                  <div className="text-xs text-slate-400">
                    Last verified: <span className="font-mono-num text-slate-200">{activeDrawer.lastVerified}</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveDrawer(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-[4px] bg-white/[0.03] border border-white/8 text-sm text-slate-300">
                <strong className="text-white">Why this recommendation:</strong>{' '}
                {activeDrawer.recommendationReason}
              </div>

              <ol className="space-y-2.5 text-sm text-slate-200 list-decimal list-inside">
                {activeDrawer.cancelSteps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/8">
                <button
                  onClick={() => {
                    onToggleEssential(activeDrawer.id);
                    setActiveDrawer({
                      ...activeDrawer,
                      essential: !activeDrawer.essential,
                    });
                  }}
                  className={`px-3.5 py-2 rounded-[4px] text-xs font-medium border flex items-center gap-1.5 cursor-pointer ${
                    activeDrawer.essential
                      ? 'bg-[#21b3a8]/15 border-[#21b3a8]/50 text-[#21b3a8]'
                      : 'border-white/15 text-slate-300 hover:border-[#21b3a8]/40'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  {activeDrawer.essential ? 'Protected Essential (FR13)' : 'Protect as Essential'}
                </button>

                <a
                  href={activeDrawer.cancelUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-[4px] bg-[#189f95] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#21b3a8]"
                >
                  Official Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manual Entry Modal (FR1) */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.form
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onSubmit={handleAddSubmit}
              onClick={(e) => e.stopPropagation()}
              className="stratzi-panel rounded-[6px] p-6 max-w-md w-full space-y-4 border-white/15"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">Add Subscription (FR1)</h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Service Name</label>
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Duolingo Super"
                    className="w-full rounded-[4px] bg-black/40 border border-white/12 px-3 py-2 text-white focus:border-[#189f95] outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={newAmount}
                      onChange={(e) => setNewAmount(e.target.value)}
                      className="w-full rounded-[4px] bg-black/40 border border-white/12 px-3 py-2 text-white font-mono-num focus:border-[#189f95] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Billing Cycle</label>
                    <select
                      value={newCycle}
                      onChange={(e) => setNewCycle(e.target.value as 'Monthly' | 'Quarterly' | 'Annual')}
                      className="w-full rounded-[4px] bg-[#111111] border border-white/12 px-3 py-2 text-white focus:border-[#189f95] outline-none"
                    >
                      <option>Monthly</option>
                      <option>Quarterly</option>
                      <option>Annual</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as SubscriptionItem['category'])}
                      className="w-full rounded-[4px] bg-[#111111] border border-white/12 px-3 py-2 text-white focus:border-[#189f95] outline-none"
                    >
                      <option>Entertainment</option>
                      <option>Music</option>
                      <option>Productivity</option>
                      <option>Cloud Storage</option>
                      <option>Design</option>
                      <option>Health &amp; Fitness</option>
                      <option>Shopping &amp; OTT</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Payment Method</label>
                    <select
                      value={newMethod}
                      onChange={(e) => setNewMethod(e.target.value as SubscriptionItem['paymentMethod'])}
                      className="w-full rounded-[4px] bg-[#111111] border border-white/12 px-3 py-2 text-white focus:border-[#189f95] outline-none"
                    >
                      <option>UPI AutoPay</option>
                      <option>Credit Card</option>
                      <option>Debit Card</option>
                      <option>Google Play</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-[4px] bg-[#189f95] text-white font-semibold text-sm hover:bg-[#21b3a8] transition-colors cursor-pointer"
              >
                Save Subscription
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CSV Detection Acceptance Test Modal (FR2–FR5) */}
      <AnimatePresence>
        {showCsvModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowCsvModal(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="stratzi-panel rounded-[6px] p-6 max-w-2xl w-full space-y-4 border-white/15 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#21b3a8] font-semibold">
                    PRD Section 8.1 Acceptance Test
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">
                    CSV Statement Recurring Detector
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Raw CSV discarded immediately after processing · Nothing added until confirmed (FR5).
                  </p>
                </div>
                <button
                  onClick={() => setShowCsvModal(false)}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-x-auto rounded-[4px] border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] text-slate-400">
                    <tr>
                      <th className="p-2.5">Date</th>
                      <th className="p-2.5">Merchant Raw Text</th>
                      <th className="p-2.5">Amount</th>
                      <th className="p-2.5">Engine Classification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {SAMPLE_CSV_DETECTION.map((row, idx) => (
                      <tr key={idx} className={row.includeByDefault ? '' : 'opacity-50'}>
                        <td className="p-2.5 font-mono-num text-slate-300">{row.date}</td>
                        <td className="p-2.5 text-white">{row.description}</td>
                        <td className="p-2.5 font-mono-num text-slate-200">₹{row.amount}</td>
                        <td className="p-2.5">
                          {row.includeByDefault ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#189f95]/15 text-[#189f95]">
                              <CheckCircle2 className="w-3 h-3" /> {row.confidence}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-slate-400">
                              <AlertCircle className="w-3 h-3" /> {row.confidence}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[4px] bg-[#189f95]/8 border border-[#189f95]/25 text-xs">
                <span className="text-slate-200">
                  <strong>Result:</strong> Detected <strong>Netflix (₹649/mo)</strong> &amp; <strong>Spotify (₹119/mo)</strong> as High Confidence. Ignored one-off Swiggy &amp; Amazon Shopping.
                </span>
                <button
                  onClick={() => setCsvConfirmed(true)}
                  className="px-4 py-1.5 rounded-lg bg-[#189f95] text-white font-semibold cursor-pointer"
                >
                  {csvConfirmed ? 'Confirmed ✓' : 'Confirm Matches (FR5)'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
