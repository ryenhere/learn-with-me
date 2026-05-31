// ── PPN 11% Tax System + Multi-Tier Plans (Rebalanced) ──

export const PPN_RATE = 0.11;

export interface PricingPlan {
  id: string;
  name: string;
  tier: "free" | "regular" | "pro" | "master";
  interval: "monthly" | "yearly";
  basePrice: number;
  discountLabel?: string;
  features: string[];
  theme: { gradient: string; badge: string; accent: string; border: string };
}

export const PLANS: PricingPlan[] = [
  {
    id: "regular-monthly",
    name: "Regular Monthly",
    tier: "regular",
    interval: "monthly",
    basePrice: 39000,
    features: [
      "AI Chat standard",
      "25 upload/bulan",
      "Quiz generator",
      "Flashcard AI",
      "AI Homework Solver",
      "Basic AI Study Roadmap",
      "Basic analytics",
    ],
    theme: { gradient: "from-slate-500 to-slate-600", badge: "bg-slate-100 text-slate-700", accent: "text-slate-600", border: "border-slate-200" },
  },
  {
    id: "regular-yearly",
    name: "Regular Yearly",
    tier: "regular",
    interval: "yearly",
    basePrice: 390000,
    discountLabel: "Hemat 17%",
    features: [
      "AI Chat standard",
      "25 upload/bulan",
      "Quiz generator",
      "Flashcard AI",
      "AI Homework Solver",
      "Basic AI Study Roadmap",
      "Basic analytics",
    ],
    theme: { gradient: "from-slate-500 to-slate-600", badge: "bg-slate-100 text-slate-700", accent: "text-slate-600", border: "border-slate-200" },
  },
  {
    id: "pro-monthly",
    name: "Pro Monthly",
    tier: "pro",
    interval: "monthly",
    basePrice: 89000,
    features: [
      "Advanced AI Tutor",
      "Unlimited upload",
      "Advanced quiz generator",
      "Smart flashcard",
      "Advanced Homework Solver",
      "Priority speed",
      "Advanced analytics",
      "Adaptive Explanation™",
      "AI Weakness Prediction™",
      "Challenge Mode",
      "Limited AI Memory",
      "Export PDF",
    ],
    theme: { gradient: "from-brand-500 to-brand-700", badge: "bg-brand-100 text-brand-700", accent: "text-brand-600", border: "border-brand-300" },
  },
  {
    id: "pro-yearly",
    name: "Pro Yearly",
    tier: "pro",
    interval: "yearly",
    basePrice: 890000,
    discountLabel: "Hemat 17%",
    features: [
      "Advanced AI Tutor",
      "Unlimited upload",
      "Advanced quiz generator",
      "Smart flashcard",
      "Advanced Homework Solver",
      "Priority speed",
      "Advanced analytics",
      "Adaptive Explanation™",
      "AI Weakness Prediction™",
      "Challenge Mode",
      "Limited AI Memory",
      "Export PDF",
    ],
    theme: { gradient: "from-brand-500 to-brand-700", badge: "bg-brand-100 text-brand-700", accent: "text-brand-600", border: "border-brand-300" },
  },
  {
    id: "master-monthly",
    name: "Master Monthly",
    tier: "master",
    interval: "monthly",
    basePrice: 179000,
    features: [
      "Elite AI Tutor memory",
      "Unlimited everything",
      "Adaptive quiz generator",
      "Adaptive flashcard",
      "Elite Homework Solver",
      "Highest priority speed",
      "Predictive analytics",
      "Cognitive Mirror™ full",
      "Weakness Prediction™ advanced",
      "Focus Detection™",
      "Challenge Mode elite",
      "Full AI Memory Teacher™",
      "AI Exam Simulator advanced",
      "Dynamic Adaptive Explanation™",
    ],
    theme: { gradient: "from-amber-500 via-orange-500 to-rose-500", badge: "bg-amber-100 text-amber-700", accent: "text-amber-600", border: "border-amber-300" },
  },
  {
    id: "master-yearly",
    name: "Master Yearly",
    tier: "master",
    interval: "yearly",
    basePrice: 1790000,
    discountLabel: "Hemat 17%",
    features: [
      "Elite AI Tutor memory",
      "Unlimited everything",
      "Adaptive quiz generator",
      "Adaptive flashcard",
      "Elite Homework Solver",
      "Highest priority speed",
      "Predictive analytics",
      "Cognitive Mirror™ full",
      "Weakness Prediction™ advanced",
      "Focus Detection™",
      "Challenge Mode elite",
      "Full AI Memory Teacher™",
      "AI Exam Simulator advanced",
      "Dynamic Adaptive Explanation™",
    ],
    theme: { gradient: "from-amber-500 via-orange-500 to-rose-500", badge: "bg-amber-100 text-amber-700", accent: "text-amber-600", border: "border-amber-300" },
  },
];

export const FREE_PLAN: PricingPlan = {
  id: "free",
  name: "Free",
  tier: "free",
  interval: "monthly",
  basePrice: 0,
  features: [
    "15 AI chat/bulan",
    "3 upload/bulan",
    "5 quiz/bulan",
    "10 flashcard/bulan",
    "Basic AI tutor",
    "Basic dashboard",
  ],
  theme: { gradient: "from-slate-300 to-slate-400", badge: "bg-slate-100 text-slate-600", accent: "text-slate-500", border: "border-slate-200" },
};

export type TierLevel = PricingPlan["tier"];

export interface TaxBreakdown {
  subtotal: number;
  ppnRate: number;
  ppnAmount: number;
  total: number;
}

export function calculateTax(plan: PricingPlan): TaxBreakdown {
  const subtotal = plan.basePrice;
  const ppnAmount = Math.round(subtotal * PPN_RATE);
  return { subtotal, ppnRate: PPN_RATE, ppnAmount, total: subtotal + ppnAmount };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export function getTierLabel(tier: TierLevel): string {
  return tier === "master" ? "Master" : tier === "pro" ? "Pro" : tier === "regular" ? "Regular" : "Free";
}

export function getTierColor(tier: TierLevel): string {
  return tier === "master" ? "text-amber-500" : tier === "pro" ? "text-brand-500" : tier === "regular" ? "text-slate-500" : "text-slate-400";
}

// ── Universal Feature Visibility — all features all users can see ──
export interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  requiredTier: TierLevel;
  premium?: boolean;
}

export const ALL_FEATURES: FeatureCard[] = [
  { id: "ai-chat", title: "AI Tutor Chat", description: "Tanya materi apapun & dapatkan penjelasan step-by-step", icon: "message-circle", requiredTier: "free", premium: false },
  { id: "ai-summary", title: "AI Summarizer", description: "Ubah materi panjang menjadi rangkuman singkat", icon: "file-text", requiredTier: "free", premium: false },
  { id: "quiz", title: "Quiz Generator", description: "Generate latihan soal otomatis dengan auto-grading", icon: "brain", requiredTier: "free", premium: false },
  { id: "flashcards", title: "Flashcard AI", description: "Flashcard otomatis + spaced repetition", icon: "layers", requiredTier: "free", premium: false },
  { id: "homework", title: "AI Homework Solver", description: "Upload soal & dapatkan solusi step-by-step", icon: "lightbulb", requiredTier: "regular", premium: false },
  { id: "roadmap", title: "AI Study Roadmap", description: "AI buatkan rencana belajar personal", icon: "route", requiredTier: "regular", premium: false },
  { id: "adaptive", title: "AI Adaptive Explanation™", description: "AI menyesuaikan gaya penjelasan berdasarkan pemahamanmu", icon: "zap", requiredTier: "pro", premium: true },
  { id: "weakness", title: "AI Weakness Prediction™", description: "AI prediksi kelemahan sebelum menjadi masalah", icon: "target", requiredTier: "pro", premium: true },
  { id: "challenge", title: "AI Challenge Mode™", description: "AI tingkatkan kesulitan & simulasi ujian nyata", icon: "trophy", requiredTier: "pro", premium: true },
  { id: "cognitive", title: "AI Cognitive Mirror™", description: "AI analisis pola belajar & buat profil kepribadian belajar", icon: "sparkles", requiredTier: "master", premium: true },
  { id: "focus", title: "AI Focus Detection™", description: "AI deteksi tingkat konsentrasi & beri rekomendasi istirahat", icon: "eye", requiredTier: "master", premium: true },
  { id: "memory", title: "AI Memory Teacher™", description: "AI ingat kesalahan & preferensi belajar selama berbulan-bulan", icon: "database", requiredTier: "master", premium: true },
  { id: "exam", title: "AI Exam Simulator", description: "Simulasi ujian real-time dengan analisis skor", icon: "clipboard-check", requiredTier: "master", premium: true },
];
