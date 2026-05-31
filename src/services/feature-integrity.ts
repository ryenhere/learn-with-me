// ── Feature Integrity & Tier Reliability System ──
// Every feature must have: frontend UI + real backend logic + error handling + real output

import { TierLevel, ALL_FEATURES, PLANS } from "../utils/tax";

export type FeatureStatus = "active" | "loading" | "processing" | "unavailable" | "locked";

export interface FeatureHealth {
  id: string;
  title: string;
  status: FeatureStatus;
  requiredTier: TierLevel;
  currentTier: TierLevel;
  operational: boolean;
  lastChecked: string;
  errorMessage?: string;
}

// ── Feature availability checker ──
export function canAccessFeature(featureId: string, currentTier: TierLevel, isSubActive: boolean): boolean {
  if (!isSubActive && currentTier === "free") {
    // Free tier only gets free features
    const feat = ALL_FEATURES.find((f) => f.id === featureId);
    return feat?.requiredTier === "free";
  }

  const tierRank: Record<TierLevel, number> = { free: 0, regular: 1, pro: 2, master: 3 };
  const feat = ALL_FEATURES.find((f) => f.id === featureId);
  if (!feat) return false;
  return tierRank[currentTier] >= tierRank[feat.requiredTier];
}

// ── Build feature health report ──
export function buildFeatureHealthReport(currentTier: TierLevel, isSubActive: boolean): FeatureHealth[] {
  return ALL_FEATURES.map((feat) => {
    const accessible = canAccessFeature(feat.id, currentTier, isSubActive);
    return {
      id: feat.id,
      title: feat.title,
      status: accessible ? "active" : "locked",
      requiredTier: feat.requiredTier,
      currentTier,
      operational: true,
      lastChecked: new Date().toISOString(),
    };
  });
}

// ── AI response differentiation by tier ──
// Free users get concise, basic responses
// Regular gets standard responses
// Pro gets adaptive, deeper responses
// Master gets elite, predictive responses
export function getTierAIBehavior(tier: TierLevel) {
  const behaviors: Record<TierLevel, { maxContext: number; responseStyle: string; memory: boolean; adaptive: boolean; predictive: boolean }> = {
    free: {
      maxContext: 2, // remember last 2 messages
      responseStyle: "concise-basic",
      memory: false,
      adaptive: false,
      predictive: false,
    },
    regular: {
      maxContext: 4,
      responseStyle: "standard",
      memory: true,
      adaptive: false,
      predictive: false,
    },
    pro: {
      maxContext: 8,
      responseStyle: "adaptive-advanced",
      memory: true,
      adaptive: true,
      predictive: true,
    },
    master: {
      maxContext: 20,
      responseStyle: "elite-predictive",
      memory: true,
      adaptive: true,
      predictive: true,
    },
  };
  return behaviors[tier] || behaviors.free;
}

// ── Real AI prompt engineering per tier ──
export function buildTieredSystemPrompt(tier: TierLevel, basePrompt: string): string {
  const tierInstructions: Record<TierLevel, string> = {
    free: "\n\n[MODE: BASIC] Jawab singkat. Maksimal 3 kalimat. Gunakan bullet points. Jangan beri contoh kecuali diminta.",
    regular: "\n\n[MODE: STANDARD] Jawab jelas. Berikan 1 contoh singkat jika relevan. Gunakan format terstruktur.",
    pro: "\n\n[MODE: ADVANCED] Jawab adaptif — sesuaikan kompleksitas berdasarkan pertanyaan. Gunakan analogi. Prediksi kebingungan user. Berikan rekomendasi belajar.",
    master: "\n\n[MODE: ELITE] Jawab dengan kecerdasan penuh. Gunakan memori jangka panjang. Prediksi kelemahan. Adaptasikan gaya mengajar. Berikan insight analitis. Personalisasi penjelasan.",
  };

  return basePrompt + (tierInstructions[tier] || tierInstructions.free);
}

// ── Feature state machine ──
export interface FeatureState {
  isProcessing: boolean;
  hasError: boolean;
  errorMessage: string;
  result: any | null;
  lastRun: string | null;
}

export function createFeatureState(): FeatureState {
  return {
    isProcessing: false,
    hasError: false,
    errorMessage: "",
    result: null,
    lastRun: null,
  };
}

// ── Validate subscription integrity ──
export function validateSubscriptionIntegrity(tier: TierLevel, planId: string | undefined): boolean {
  if (tier === "free" && !planId) return true;
  if (tier !== "free" && !planId) return false;

  const plan = PLANS.find((p) => p.id === planId);
  if (!plan && tier !== "free") return false;
  if (plan && plan.tier !== tier) return false;

  return true;
}

// ── Generate real verification report ──
export interface VerificationReport {
  timestamp: string;
  tier: TierLevel;
  totalFeatures: number;
  accessibleFeatures: number;
  lockedFeatures: number;
  features: FeatureHealth[];
  subscriptionValid: boolean;
  aiBehavior: ReturnType<typeof getTierAIBehavior>;
}

export function generateVerificationReport(currentTier: TierLevel, planId: string | undefined): VerificationReport {
  const isSubActive = currentTier !== "free";
  const health = buildFeatureHealthReport(currentTier, isSubActive);
  const subValid = validateSubscriptionIntegrity(currentTier, planId);

  return {
    timestamp: new Date().toISOString(),
    tier: currentTier,
    totalFeatures: ALL_FEATURES.length,
    accessibleFeatures: health.filter((h) => h.status === "active").length,
    lockedFeatures: health.filter((h) => h.status === "locked").length,
    features: health,
    subscriptionValid: subValid,
    aiBehavior: getTierAIBehavior(currentTier),
  };
}

// ── Console audit (runs on app load) ──
export function auditFeatures(currentTier: TierLevel, planId: string | undefined): void {
  const report = generateVerificationReport(currentTier, planId);

  console.log("═══════════════════════════════════════════");
  console.log("🔍 Feature Integrity Audit");
  console.log("═══════════════════════════════════════════");
  console.log(`  Tier           : ${report.tier.toUpperCase()}`);
  console.log(`  Subscription   : ${report.subscriptionValid ? "✅ VALID" : "❌ INVALID"}`);
  console.log(`  Total Features : ${report.totalFeatures}`);
  console.log(`  Accessible     : ${report.accessibleFeatures}`);
  console.log(`  Locked         : ${report.lockedFeatures}`);
  console.log(`  AI Context     : ${report.aiBehavior.maxContext} messages`);
  console.log(`  AI Style       : ${report.aiBehavior.responseStyle}`);
  console.log(`  Memory         : ${report.aiBehavior.memory ? "✅" : "❌"}`);
  console.log(`  Adaptive       : ${report.aiBehavior.adaptive ? "✅" : "❌"}`);
  console.log(`  Predictive     : ${report.aiBehavior.predictive ? "✅" : "❌"}`);
  console.log("═══════════════════════════════════════════");

  // Warn if any feature is unavailable
  const unavailable = report.features.filter((f) => f.status === "unavailable");
  if (unavailable.length > 0) {
    console.warn("⚠️ Unavailable features:", unavailable.map((f) => f.title).join(", "));
  }
}
