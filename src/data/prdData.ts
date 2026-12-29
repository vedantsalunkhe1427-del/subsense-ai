export type HealthBand = 'Keep' | 'Review' | 'Consider cancelling';

export interface SubscriptionItem {
  id: string;
  name: string;
  vendorHint: string;
  category: 'Design' | 'Health & Fitness' | 'Shopping & OTT' | 'Entertainment' | 'Music' | 'Cloud Storage' | 'Productivity';
  paymentMethod: 'UPI AutoPay' | 'Debit Card' | 'Credit Card' | 'Google Play';
  billingCycle: 'Monthly' | 'Quarterly' | 'Annual';
  rawPrice: number; // actual billed amount for its cycle
  monthlyEquivalent: number; // deterministic monthly cost
  nextRenewalDate: string; // e.g. '2027-01-04'
  usesIn30Days: number;
  maxExpectedUses: number; // category scale for FR14
  valueRating: number; // 1–5
  importanceRating: number; // 1–5
  uniquenessScore: number; // 0–100 (lower if overlapping service exists)
  essential: boolean; // FR13 protection
  isTrial?: boolean;
  trialEndDate?: string;
  postTrialPrice?: number;
  overlapWith?: string; // FR17
  lastPriceChange?: { from: number; to: number; date: string }; // FR18
  cancelUrl: string;
  cancelSteps: string[];
  lastVerified: string;
  color: string;
  recommendationReason: string;
}

export const MONTHLY_BUDGET = 8000;

export const INITIAL_SUBSCRIPTIONS: SubscriptionItem[] = [
  {
    id: 'canva-pro',
    name: 'Canva Pro',
    vendorHint: 'CANVA*PRO SUBSCRIPTION',
    category: 'Design',
    paymentMethod: 'UPI AutoPay',
    billingCycle: 'Monthly',
    rawPrice: 499,
    monthlyEquivalent: 499,
    nextRenewalDate: '2027-01-02',
    usesIn30Days: 0,
    maxExpectedUses: 12,
    valueRating: 1,
    importanceRating: 1,
    uniquenessScore: 70,
    essential: false,
    cancelUrl: 'https://www.canva.com/settings/billing-and-teams',
    cancelSteps: [
      'Open Canva Settings → Billing & Plans.',
      'Locate your active Canva Pro plan.',
      'Select “Manage” → “Cancel plan” and confirm.',
      'Pause or revoke the UPI AutoPay mandate in your UPI app if listed.',
    ],
    lastVerified: '2026-12-20',
    color: '#6e6e6e',
    recommendationReason: 'Zero reported uses in the last 30 days. Free tier covers basic college slides.',
  },
  {
    id: 'fitness-app',
    name: 'Fitness App',
    vendorHint: 'CULTFIT*DIGITAL PASS',
    category: 'Health & Fitness',
    paymentMethod: 'Google Play',
    billingCycle: 'Monthly',
    rawPrice: 300,
    monthlyEquivalent: 300,
    nextRenewalDate: '2027-01-05',
    usesIn30Days: 0,
    maxExpectedUses: 20,
    valueRating: 1,
    importanceRating: 2,
    uniquenessScore: 75,
    essential: false,
    cancelUrl: 'https://play.google.com/store/account/subscriptions',
    cancelSteps: [
      'Open Google Play Store → Profile icon → Payments & subscriptions.',
      'Tap Subscriptions and select the Fitness App pass.',
      'Choose Cancel subscription and confirm reason.',
    ],
    lastVerified: '2026-12-18',
    color: '#6e6e6e',
    recommendationReason: 'Zero workouts logged in 30 days. Cancelling immediately saves ₹300/month.',
  },
  {
    id: 'amazon-prime',
    name: 'Amazon Prime',
    vendorHint: 'AMAZON PRIME IN',
    category: 'Shopping & OTT',
    paymentMethod: 'Credit Card',
    billingCycle: 'Monthly',
    rawPrice: 299,
    monthlyEquivalent: 299,
    nextRenewalDate: '2027-01-09',
    usesIn30Days: 2,
    maxExpectedUses: 12,
    valueRating: 2,
    importanceRating: 2,
    uniquenessScore: 55,
    essential: false,
    lastPriceChange: { from: 179, to: 299, date: '2026-10-12' },
    cancelUrl: 'https://www.amazon.in/mc/pipelines/cancellation',
    cancelSteps: [
      'Sign in to Amazon.in → Account → Prime Membership.',
      'Click “Manage Membership” → “Update, Cancel and More”.',
      'Select “End Membership” and confirm end-of-cycle cancellation.',
    ],
    lastVerified: '2026-12-22',
    color: '#c7c7c7',
    recommendationReason: 'Low usage (2 uses/mo → ₹150 per use) and high overlap with existing OTT. Cancelling with Canva & Fitness saves ₹1,098/mo.',
  },
  {
    id: 'netflix',
    name: 'Netflix Standard',
    vendorHint: 'NETFLIX.COM MUMBAI',
    category: 'Entertainment',
    paymentMethod: 'UPI AutoPay',
    billingCycle: 'Monthly',
    rawPrice: 649,
    monthlyEquivalent: 649,
    nextRenewalDate: '2027-01-14',
    usesIn30Days: 18,
    maxExpectedUses: 20,
    valueRating: 4,
    importanceRating: 4,
    uniquenessScore: 85,
    essential: false,
    cancelUrl: 'https://www.netflix.com/cancelplan',
    cancelSteps: [
      'Go to Netflix Account page in browser.',
      'Under Membership & Billing, click Cancel Membership.',
      'Confirm “Finish Cancellation” before renewal date.',
    ],
    lastVerified: '2026-12-15',
    color: '#189f95',
    recommendationReason: 'Strong regular usage (18 uses/mo → ₹36 per use). Consider Mobile/Basic plan if watching alone.',
  },
  {
    id: 'spotify',
    name: 'Spotify Individual',
    vendorHint: 'SPOTIFY INDIA PVT',
    category: 'Music',
    paymentMethod: 'UPI AutoPay',
    billingCycle: 'Monthly',
    rawPrice: 119,
    monthlyEquivalent: 119,
    nextRenewalDate: '2027-01-19',
    usesIn30Days: 28,
    maxExpectedUses: 30,
    valueRating: 5,
    importanceRating: 4,
    uniquenessScore: 45,
    essential: false,
    overlapWith: 'YouTube Premium',
    cancelUrl: 'https://www.spotify.com/in-en/account/overview/',
    cancelSteps: [
      'Visit Spotify Account Overview → Your Plan.',
      'Click “Change Plan” → scroll to “Cancel Premium”.',
      'Confirm cancellation to drop to Free tier.',
    ],
    lastVerified: '2026-12-21',
    color: '#189f95',
    recommendationReason: 'Daily listener (₹4/use). Note: overlaps with YouTube Premium Music — keep whichever you prefer.',
  },
  {
    id: 'youtube-premium',
    name: 'YouTube Premium',
    vendorHint: 'GOOGLE*YOUTUBE PREM',
    category: 'Music',
    paymentMethod: 'Google Play',
    billingCycle: 'Monthly',
    rawPrice: 149,
    monthlyEquivalent: 149,
    nextRenewalDate: '2027-01-12',
    usesIn30Days: 7,
    maxExpectedUses: 25,
    valueRating: 3,
    importanceRating: 3,
    uniquenessScore: 40,
    essential: false,
    overlapWith: 'Spotify Individual',
    cancelUrl: 'https://www.youtube.com/paid_memberships',
    cancelSteps: [
      'Open YouTube → Profile → Purchases and memberships.',
      'Tap Manage membership → Deactivate → Continue to cancel.',
    ],
    lastVerified: '2026-12-19',
    color: '#c7c7c7',
    recommendationReason: 'Duplicate music benefit alongside Spotify Individual. Review whether ad-free video justifies keeping both.',
  },
  {
    id: 'google-one',
    name: 'Google One 2TB',
    vendorHint: 'GOOGLE*CLOUD STORAGE',
    category: 'Cloud Storage',
    paymentMethod: 'Debit Card',
    billingCycle: 'Monthly',
    rawPrice: 650,
    monthlyEquivalent: 650,
    nextRenewalDate: '2027-01-24',
    usesIn30Days: 30,
    maxExpectedUses: 30,
    valueRating: 5,
    importanceRating: 5,
    uniquenessScore: 95,
    essential: true,
    cancelUrl: 'https://one.google.com/settings',
    cancelSteps: [
      'Protected essential backup storage (FR13).',
      'To downgrade, visit Google One Settings → Change membership plan.',
    ],
    lastVerified: '2026-12-23',
    color: '#189f95',
    recommendationReason: 'Protected Essential service (FR13) — active cloud backup for academic files & photos.',
  },
  {
    id: 'ai-study-plan',
    name: 'AI Coding & Study Plan',
    vendorHint: 'DEVTOOLS*ANNUAL PRO',
    category: 'Productivity',
    paymentMethod: 'Credit Card',
    billingCycle: 'Annual',
    rawPrice: 12348,
    monthlyEquivalent: 1029, // 12348 / 12 = 1029 exact!
    nextRenewalDate: '2027-06-15',
    usesIn30Days: 24,
    maxExpectedUses: 26,
    valueRating: 5,
    importanceRating: 5,
    uniquenessScore: 90,
    essential: false,
    cancelUrl: 'https://example.com/billing-portal',
    cancelSteps: [
      'Open Account → Billing → Manage Annual Subscription.',
      'Turn off auto-renew before 15 June 2027 (FR7: ₹12,348/yr = ₹1,029/mo eq.).',
    ],
    lastVerified: '2026-12-10',
    color: '#189f95',
    recommendationReason: 'High academic ROI (24 uses/mo → ₹43/use). Annual billing converted to ₹1,029/mo equivalent (FR7).',
  },
];

export interface FreeTrialItem {
  id: string;
  name: string;
  endDate: string;
  daysLeft: number;
  postTrialPrice: number;
  cycle: string;
  paymentMethod: string;
  status: 'Active' | 'Snoozed' | 'Cancelled';
}

export const INITIAL_TRIALS: FreeTrialItem[] = [
  {
    id: 'trial-notion',
    name: 'Notion Plus AI Trial',
    endDate: '2027-01-01',
    daysLeft: 3,
    postTrialPrice: 820,
    cycle: 'Monthly',
    paymentMethod: 'Credit Card',
    status: 'Active',
  },
  {
    id: 'trial-hotstar',
    name: 'JioHotstar Super Trial',
    endDate: '2027-01-06',
    daysLeft: 8,
    postTrialPrice: 299,
    cycle: 'Quarterly',
    paymentMethod: 'UPI AutoPay',
    status: 'Active',
  },
];

/** Deterministic FR14 Health Score Calculation (0–100) */
export function computeHealthScore(sub: {
  usesIn30Days: number;
  maxExpectedUses: number;
  valueRating: number; // 1–5
  importanceRating: number; // 1–5
  uniquenessScore: number; // 0–100
  monthlyEquivalent: number;
}, budget: number = MONTHLY_BUDGET) {
  const usageNorm = Math.min(100, Math.round((sub.usesIn30Days / Math.max(1, sub.maxExpectedUses)) * 100));
  const valueNorm = Math.round(((sub.valueRating - 1) / 4) * 100);
  const importanceNorm = Math.round(((sub.importanceRating - 1) / 4) * 100);
  const uniquenessNorm = Math.max(0, Math.min(100, Math.round(sub.uniquenessScore)));
  const budgetSharePct = (sub.monthlyEquivalent / Math.max(1, budget)) * 100;
  // Affordability: 0% share => 100 score, 25%+ share => 0 score
  const affordabilityNorm = Math.max(0, Math.min(100, Math.round(100 - budgetSharePct * 4)));

  const total = Math.round(
    usageNorm * 0.35 +
      valueNorm * 0.25 +
      importanceNorm * 0.2 +
      uniquenessNorm * 0.1 +
      affordabilityNorm * 0.1
  );

  let band: HealthBand = 'Keep';
  if (total < 30) band = 'Consider cancelling';
  else if (total < 70) band = 'Review';

  return {
    total,
    band,
    components: {
      usage: usageNorm,
      value: valueNorm,
      importance: importanceNorm,
      uniqueness: uniquenessNorm,
      affordability: affordabilityNorm,
    },
  };
}

/** Deterministic FR16 Cost Per Use */
export function computeCostPerUse(monthlyCost: number, uses: number): string {
  if (uses <= 0) return 'No usage';
  return `₹${Math.round(monthlyCost / uses)}/use`;
}

/** Sample CSV Statement Rows (PRD Section 8.1 Acceptance Test) */
export interface CsvRow {
  date: string;
  description: string;
  amount: number;
  merchantGroup: string;
  confidence: 'High (3+ matches)' | 'Possible (2 matches)' | 'One-off (Ignore)';
  detectedCycle: string;
  includeByDefault: boolean;
}

export const SAMPLE_CSV_DETECTION: CsvRow[] = [
  { date: '2026-01-14', description: 'UPI/NETFLIX.COM/AUTO', amount: 649, merchantGroup: 'Netflix Standard', confidence: 'High (3+ matches)', detectedCycle: 'Monthly', includeByDefault: true },
  { date: '2026-02-14', description: 'UPI/NETFLIX.COM/AUTO', amount: 649, merchantGroup: 'Netflix Standard', confidence: 'High (3+ matches)', detectedCycle: 'Monthly', includeByDefault: true },
  { date: '2026-03-14', description: 'UPI/NETFLIX.COM/AUTO', amount: 649, merchantGroup: 'Netflix Standard', confidence: 'High (3+ matches)', detectedCycle: 'Monthly', includeByDefault: true },
  { date: '2026-01-19', description: 'SPOTIFY INDIA PVT LTD', amount: 119, merchantGroup: 'Spotify Individual', confidence: 'High (3+ matches)', detectedCycle: 'Monthly', includeByDefault: true },
  { date: '2026-02-19', description: 'SPOTIFY INDIA PVT LTD', amount: 119, merchantGroup: 'Spotify Individual', confidence: 'High (3+ matches)', detectedCycle: 'Monthly', includeByDefault: true },
  { date: '2026-03-19', description: 'SPOTIFY INDIA PVT LTD', amount: 119, merchantGroup: 'Spotify Individual', confidence: 'High (3+ matches)', detectedCycle: 'Monthly', includeByDefault: true },
  { date: '2026-02-08', description: 'SWIGGY INSTAMART BLR', amount: 482, merchantGroup: 'Swiggy', confidence: 'One-off (Ignore)', detectedCycle: 'One-time', includeByDefault: false },
  { date: '2026-03-21', description: 'AMAZON SHOPPING IN', amount: 1299, merchantGroup: 'Amazon Shopping', confidence: 'One-off (Ignore)', detectedCycle: 'One-time', includeByDefault: false },
];

export const AI_MATRIX = [
  { task: 'Totals, budgets, health score', method: 'SQL and arithmetic', layer: 'Deterministic', guarantee: '0% wrong calculations' },
  { task: 'Reminders', method: 'Scheduler (IST, once per due item)', layer: 'Deterministic', guarantee: '99% delivery target' },
  { task: 'Recurring detection', method: 'Rules & pattern matching; ML optional', layer: 'Deterministic', guarantee: '95% precision / 90% recall' },
  { task: 'Merchant names & categories', method: 'Fuzzy matching and NLP', layer: 'AI-Assisted', guarantee: 'User confirms before save' },
  { task: 'Duplicate services', method: 'Category rules, then embeddings', layer: 'AI-Assisted', guarantee: 'Human-in-the-loop prompt' },
  { task: 'Explanations and chat', method: 'LLM over computed backend data', layer: 'AI-Assisted', guarantee: 'LLM never computes math' },
  { task: 'Plan comparison', method: 'Verified retrieval plus LLM', layer: 'AI-Assisted', guarantee: 'Always shows check date' },
];

export const PERSONAS = [
  {
    title: 'College student',
    age: '18–24',
    problem: 'Limited budget',
    need: 'Save money',
    mvp: true,
    note: 'Initial pilot validation at IIIT Nagpur.',
  },
  {
    title: 'Working professional',
    age: '22–35',
    problem: 'Forgotten subscriptions',
    need: 'Automation',
    mvp: true,
    note: 'Included in MVP up to age 30.',
  },
  {
    title: 'Family manager',
    age: '30–50',
    problem: 'Duplicate family plans',
    need: 'Shared management',
    mvp: false,
    note: 'Planned for post-MVP Family tier (₹99/mo).',
  },
  {
    title: 'Freelancer',
    age: '20–40',
    problem: 'High software costs',
    need: 'Cost optimisation',
    mvp: false,
    note: 'Planned expansion for SaaS stack optimization.',
  },
];

export const ASSUMPTIONS = [
  { label: 'Users underestimate their spend', target: '> 50%', pct: 50, detail: 'Unsure or off by more than 20% of real spend' },
  { label: 'The problem is common', target: '> 40%', pct: 40, detail: 'Have missed a trial or been charged unexpectedly' },
  { label: 'Users will share statement data', target: '> 40%', pct: 40, detail: 'Would upload a redacted CSV (else lead with manual)' },
  { label: 'Some will pay', target: '≥ 3 / 10', pct: 30, detail: 'Interviewees accept ₹49/month after seeing value' },
];

export const MOSCOW_SCOPE = [
  {
    priority: 'Must' as const,
    reason: 'Delivers visibility and a first saving',
    color: '#189f95',
    items: ['Manual entry', 'CSV upload', 'Recurring detection', 'Dashboard', 'Renewal & trial reminders', 'Rule-based savings recommendations', 'Cancellation steps'],
  },
  {
    priority: 'Should' as const,
    reason: 'Improves the quality of decisions',
    color: '#21b3a8',
    items: ['Health score (0–100)', 'Cost per use', 'Duplicate detection', 'Price change alerts', 'Plan comparison', 'AI copilot'],
  },
  {
    priority: 'Could' as const,
    reason: 'Valuable once the core is proven',
    color: '#c7c7c7',
    items: ['What-if simulator', 'OTT rotation', 'Student discounts', 'Family management', 'Receipt OCR', 'Email integration'],
  },
  {
    priority: "Won't" as const,
    reason: 'Too much risk and compliance work',
    color: '#6e6e6e',
    items: ['Bank integration / account access', 'UPI mandate control', 'Autonomous payments', 'Automated cancellation or negotiation'],
  },
];

export interface FunctionalReq {
  id: string;
  section: string;
  priority: 'Must' | 'Should';
  text: string;
}

export const FUNCTIONAL_REQUIREMENTS: FunctionalReq[] = [
  { id: 'FR1', section: '8.1 Add & Detect', priority: 'Must', text: 'Manual entry captures name, amount, billing cycle, next renewal date, category and payment method.' },
  { id: 'FR2', section: '8.1 Add & Detect', priority: 'Must', text: 'CSV upload accepts date, description and amount, with column mapping and clear errors for bad rows.' },
  { id: 'FR3', section: '8.1 Add & Detect', priority: 'Must', text: 'Detection weighs merchant similarity, frequency, amount similarity, repetitions and date variation.' },
  { id: 'FR4', section: '8.1 Add & Detect', priority: 'Must', text: '3+ matching charges = high confidence; 2 = “possible”; 1 known merchant = suggested for review.' },
  { id: 'FR5', section: '8.1 Add & Detect', priority: 'Must', text: 'Nothing is added until the user explicitly confirms it.' },
  { id: 'FR6', section: '8.2 Dashboard', priority: 'Must', text: 'Show active count, monthly & annual spend, budget use, potential savings, renewals, unused & trials.' },
  { id: 'FR7', section: '8.2 Dashboard', priority: 'Must', text: 'Break spend down by category. Convert annual and quarterly plans to monthly equivalents.' },
  { id: 'FR8', section: '8.3 Reminders', priority: 'Must', text: 'Calendar lists upcoming charges. Users choose reminder lead time (3 days default).' },
  { id: 'FR9', section: '8.3 Reminders', priority: 'Must', text: 'MVP channels are in-app and email. Web push and calendar integration follow.' },
  { id: 'FR10', section: '8.3 Reminders', priority: 'Must', text: 'Trials store end date and post-trial price, with continue, snooze, cancel steps or mark cancelled.' },
  { id: 'FR11', section: '8.4 Recommendations', priority: 'Must', text: 'Each recommendation shows action, reason, monthly & annual saving, and accept/dismiss controls.' },
  { id: 'FR12', section: '8.4 Recommendations', priority: 'Must', text: 'Cancellation steps link to official management pages and show the date last verified.' },
  { id: 'FR13', section: '8.4 Recommendations', priority: 'Must', text: 'Essential services (e.g., backup storage) can be protected from cancellation suggestions.' },
  { id: 'FR14', section: '8.5 Health Score', priority: 'Should', text: 'Score each subscription 0–100: Usage 35%, Value 25%, Importance 20%, Uniqueness 10%, Affordability 10%.' },
  { id: 'FR15', section: '8.5 Health Score', priority: 'Should', text: 'Bands: 70–100 Keep, 30–69 Review, 0–29 Consider cancelling.' },
  { id: 'FR16', section: '8.5 Health Score', priority: 'Should', text: 'Cost per use = monthly cost ÷ monthly uses. At zero uses, show “No usage”.' },
  { id: 'FR17', section: '8.6 Duplicates & Plans', priority: 'Should', text: 'Flag overlapping services (e.g., Spotify and YouTube Music) and ask whether both are needed.' },
  { id: 'FR18', section: '8.6 Duplicates & Plans', priority: 'Should', text: 'Alert when a confirmed merchant’s recurring amount changes.' },
  { id: 'FR19', section: '8.6 Duplicates & Plans', priority: 'Should', text: 'Compare monthly and annual plans with break-even months using verified prices + check date.' },
  { id: 'FR20', section: '8.7 AI Copilot', priority: 'Should', text: 'Answer questions about user’s own subscriptions (e.g., how to save ₹1,000 a month).' },
  { id: 'FR21', section: '8.7 AI Copilot', priority: 'Should', text: 'All figures come from backend functions. The model must NOT calculate them.' },
  { id: 'FR22', section: '8.7 AI Copilot', priority: 'Should', text: 'If data is missing or a price is unverified, explicitly say so.' },
];

export const DELIVERY_WEEKS = [
  { week: 1, title: 'Research & Scope', work: 'Research, competitor review, wireframes', exitCheck: 'Assumptions reviewed, scope frozen' },
  { week: 2, title: 'Core Foundation', work: 'Login, data model, manual entry', exitCheck: 'A user can save subscriptions' },
  { week: 3, title: 'CSV & Detection', work: 'CSV upload and detection engine', exitCheck: 'Test statements meet targets (95%/90%)' },
  { week: 4, title: 'Visibility & Alerts', work: 'Dashboard, calendar, reminders, trials', exitCheck: 'Sample profile totals are correct (₹3,694)' },
  { week: 5, title: 'Intelligence Layer', work: 'Recommendations, cancel steps, health score', exitCheck: 'Every suggestion has a reason' },
  { week: 6, title: 'Pilot & Launch', work: 'Usability test, fixes, deployment', exitCheck: '5–10 users complete onboarding' },
];

export const SUCCESS_METRICS = [
  { metric: 'Onboarding completion', target: '80%', score: 80, color: '#189f95' },
  { metric: 'Detection precision / recall', target: '95% / 90%', score: 95, color: '#21b3a8' },
  { metric: 'Verified monthly savings / active user', target: '₹300', score: 75, color: '#189f95' },
  { metric: 'Recommendation acceptance', target: '30%', score: 30, color: '#c7c7c7' },
  { metric: 'Day 30 retention', target: '40%', score: 40, color: '#21b3a8' },
  { metric: 'Reminder delivery (IST)', target: '99%', score: 99, color: '#189f95' },
  { metric: 'AI response time', target: '< 4 sec', score: 88, color: '#21b3a8' },
  { metric: 'Wrong financial calculations', target: '0%', score: 100, color: '#189f95' },
];

export const PRICING_PLANS = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    highlight: false,
    badge: 'MVP Default',
    features: [
      'Up to 10 subscriptions (sample student has 8)',
      'Renewal & trial reminders (IST)',
      'Basic spend analytics & category breakdown',
      'Limited AI insights & CSV analysis',
    ],
  },
  {
    name: 'Premium',
    price: '₹49',
    period: '/ month',
    highlight: true,
    badge: 'Hypothesis',
    features: [
      'Unlimited subscription tracking',
      'AI Copilot within fair use',
      'Full CSV statement detection & reports',
      'Plan optimisation & break-even comparisons',
    ],
  },
  {
    name: 'Family',
    price: '₹99',
    period: '/ month',
    highlight: false,
    badge: 'Later Release',
    features: [
      'All Premium features included',
      'Shared family dashboard',
      'Duplicate family plan detection',
      'Multi-member renewal alerts',
    ],
  },
];

export const COMPETITORS = [
  { name: 'Rocket Money', area: 'Discovery and cancellation', indiaGap: 'US-focused bank sync, no UPI AutoPay' },
  { name: 'Bobby, Subby', area: 'Manual tracking and management', indiaGap: 'No CSV detection or explainable AI' },
  { name: 'Money Manager', area: 'Expense analytics', indiaGap: 'General expenses, weak renewal tracking' },
  { name: 'Google Play', area: 'App subscriptions', indiaGap: 'Play Store only — misses cards & UPI' },
  { name: 'Google Pay, PhonePe', area: 'UPI AutoPay & recurring payments', indiaGap: 'No usage scoring or cross-app view' },
  { name: 'CRED', area: 'Personal finance experience', indiaGap: 'Card-centric, not student-budget first' },
];

export const PRIVACY_RULES = [
  'Never ask for banking passwords, OTPs, PINs or full card numbers.',
  'Use synthetic statements for development; ask testers to redact real ones.',
  'Discard raw CSV files immediately after processing; full user data deletion.',
  'Restrict every record to its owner via Supabase row-level security (RLS).',
  'Send the LLM only minimal computed fields with zero account identifiers.',
  'Design for consent & deletion duties under India’s DPDP Act before launch.',
];

export const RISKS = [
  { risk: "Users won’t upload statements", mitigation: 'Make manual entry fast and explain data handling transparently.' },
  { risk: 'Messy merchant names cause wrong matches', mitigation: 'Require confirmation step (FR5) plus curated merchant alias list.' },
  { risk: 'Self-reported usage is inaccurate', mitigation: 'Gentle monthly check-in with editable usage answers.' },
  { risk: 'Prices or cancellation steps go stale', mitigation: 'Display verified check dates and link to official portals.' },
  { risk: 'AI gives wrong or overconfident answer', mitigation: 'Computed backend figures only, fixed test set, clear reasons.' },
  { risk: 'Low return visits', mitigation: 'Timely IST reminders and a concise monthly savings summary.' },
];

export const OPEN_QUESTIONS = [
  'Is the first release a student pilot only, or also open to working professionals?',
  'How are UPI AutoPay mandates that don’t appear clearly in statements captured?',
  'How should usage be scaled for services such as cloud storage?',
  'Which channel do students actually notice for reminders (in-app, email, WhatsApp)?',
  'Who keeps verified subscription prices and cancellation instructions up to date?',
];
