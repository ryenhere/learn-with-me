// ── AI Cost Optimization & Smart Usage System ──
// Caching, prompt optimization, token estimation, cost tracking + educational barrier

import { mistralChatStreamRaw, mistralChatRaw } from "./mistral-optimized";
import { buildSafeMessages } from "./ai-barrier";
import { compressResponse, truncateToBudget, repairAIOutput } from "./response-compressor";
import { sanitizeAIOutput, deduplicateSentences } from "./sanitizer";

// ── Cache ──
const CACHE_PREFIX = "belajarai_cache_";

interface CacheEntry {
  response: string;
  timestamp: number;
  ttlMs: number;
}

const CACHE_TTL: Record<string, number> = {
  default: 7 * 24 * 60 * 60 * 1000,    // 7 days
  flashcard: 30 * 24 * 60 * 60 * 1000, // 30 days
  quiz: 14 * 24 * 60 * 60 * 1000,      // 14 days
  summary: 1 * 24 * 60 * 60 * 1000,    // 1 day
  tutor: 5 * 60 * 1000,               // 5 minutes
};

function getCacheKey(prompt: string, category = "default"): string {
  // Normalize: trim, lowercase, remove extra whitespace
  const normalized = prompt.trim().toLowerCase().replace(/\s+/g, " ");
  // Hash: fast fingerprint
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = ((hash << 5) - hash) + normalized.charCodeAt(i);
    hash |= 0;
  }
  return `${CACHE_PREFIX}${category}_${Math.abs(hash).toString(36)}`;
}

export function getCachedResponse(prompt: string, category = "default"): string | null {
  try {
    const key = getCacheKey(prompt, category);
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const entry: CacheEntry = JSON.parse(raw);
    const now = Date.now();
    if (now - entry.timestamp > entry.ttlMs) {
      localStorage.removeItem(key);
      return null;
    }
    return entry.response;
  } catch {
    return null;
  }
}

export function setCachedResponse(prompt: string, response: string, category = "default") {
  try {
    const key = getCacheKey(prompt, category);
    const ttlMs = CACHE_TTL[category] || CACHE_TTL.default;
    const entry: CacheEntry = { response, timestamp: Date.now(), ttlMs };
    localStorage.setItem(key, JSON.stringify(entry));

    // Prune old entries if too many (keep max 200)
    pruneCache();
  } catch {}
}

function pruneCache() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(CACHE_PREFIX)) keys.push(k);
    }
    if (keys.length > 200) {
      keys.slice(0, keys.length - 200).forEach((k) => localStorage.removeItem(k));
    }
  } catch {}
}

// ── Token estimation ──
export function estimateTokens(text: string): number {
  // Rough estimate: ~4 chars per token for Bahasa Indonesia/English
  return Math.ceil(text.length / 4);
}

export function estimateCost(tokensIn: number, tokensOut: number): number {
  // Mistral Small pricing (approximate):
  // Input: $0.2 / 1M tokens = Rp3 / 1M tokens
  // Output: $0.6 / 1M tokens = Rp9 / 1M tokens
  // Simplified: ~Rp12 per 1M total tokens
  const totalTokens = tokensIn + tokensOut;
  return (totalTokens / 1_000_000) * 12; // in IDR
}

// ── Prompt optimization ──
export function optimizePrompt(prompt: string, maxTokens = 1500): string {
  let optimized = prompt
    .trim()
    .replace(/\n{3,}/g, "\n\n")          // Collapse multiple newlines
    .replace(/\s{3,}/g, "  ")            // Collapse multiple spaces
    .replace(/\b(sangat|sekali|banget)\b/gi, ""); // Remove filler words

  // Truncate if too long
  const estimatedTokens = estimateTokens(optimized);
  if (estimatedTokens > maxTokens) {
    const maxChars = maxTokens * 4;
    // Try to cut at sentence boundary
    const truncated = optimized.slice(0, maxChars);
    const lastPeriod = truncated.lastIndexOf(".");
    const lastNewline = truncated.lastIndexOf("\n");
    const cutPoint = Math.max(lastPeriod, lastNewline);
    optimized = cutPoint > maxChars * 0.6 ? truncated.slice(0, cutPoint + 1) : truncated;
  }

  return optimized;
}

// ── Duplicate detection ──
const recentPrompts: { hash: number; time: number }[] = [];
export function isDuplicatePrompt(prompt: string, windowMs = 30_000): boolean {
  const normalized = prompt.trim().toLowerCase().replace(/\s+/g, " ");
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = ((hash << 5) - hash) + normalized.charCodeAt(i);
    hash |= 0;
  }

  const now = Date.now();
  // Clean old entries
  while (recentPrompts.length && recentPrompts[0].time < now - windowMs) {
    recentPrompts.shift();
  }

  const isDup = recentPrompts.some((p) => p.hash === hash);
  recentPrompts.push({ hash, time: now });

  // Keep only last 100
  if (recentPrompts.length > 100) recentPrompts.shift();

  return isDup;
}

// ── Cost tracker ──
const COST_KEY = "belajarai_ai_cost";

interface CostEntry {
  timestamp: number;
  feature: string;
  tokensIn: number;
  tokensOut: number;
  costRp: number;
}

export function trackAICost(feature: string, tokensIn: number, tokensOut: number) {
  const cost = estimateCost(tokensIn, tokensOut);
  const entry: CostEntry = { timestamp: Date.now(), feature, tokensIn, tokensOut, costRp: cost };

  try {
    const raw = localStorage.getItem(COST_KEY);
    const history: CostEntry[] = raw ? JSON.parse(raw) : [];
    history.push(entry);

    // Keep last 1000 entries
    const trimmed = history.slice(-1000);
    localStorage.setItem(COST_KEY, JSON.stringify(trimmed));
  } catch {}

  // Console report
  console.log(
    `[💰 AI Cost] ${feature}: ${tokensIn}+${tokensOut}=${tokensIn + tokensOut} tokens ≈ Rp${cost.toFixed(2)}`
  );
}

export function getAICostReport() {
  try {
    const raw = localStorage.getItem(COST_KEY);
    if (!raw) return { totalCost: 0, totalTokens: 0, byFeature: {} as Record<string, number>, entries: [] };

    const entries: CostEntry[] = JSON.parse(raw);
    const totalCost = entries.reduce((sum, e) => sum + e.costRp, 0);
    const totalTokens = entries.reduce((sum, e) => sum + e.tokensIn + e.tokensOut, 0);
    const byFeature: Record<string, number> = {};
    entries.forEach((e) => {
      byFeature[e.feature] = (byFeature[e.feature] || 0) + e.costRp;
    });

    return { totalCost, totalTokens, byFeature, entries: entries.slice(-50) };
  } catch {
    return { totalCost: 0, totalTokens: 0, byFeature: {}, entries: [] };
  }
}

// ── Smart chat (with caching, optimization, cost tracking) ──
export async function smartChat(
  messages: { role: string; content: string }[],
  options?: { temperature?: number; maxTokens?: number; category?: string; skipCache?: boolean }
): Promise<string> {
  const category = options?.category || "default";
  const lastMsg = messages[messages.length - 1]?.content || "";
  const optimizedMsg = optimizePrompt(lastMsg);

  // Check cache
  if (!options?.skipCache) {
    const cached = getCachedResponse(optimizedMsg, category);
    if (cached) {
      console.log("[⚡ Cache HIT]", category, `saved ~${estimateTokens(cached)} tokens`);
      return cached;
    }
  }

  // Duplicate check
  if (isDuplicatePrompt(optimizedMsg)) {
    console.log("[⚠️ Duplicate detected]", category);
  }

  // 🛡️ Educational barrier — pass full messages for context-aware analysis
  const barrier = buildSafeMessages(optimizedMsg, undefined, messages);
  if (barrier.blocked) {
    console.log("[🛡️ Barrier BLOCKED]", barrier.blockReason);
    return barrier.messages[0]?.content || "Maaf, pertanyaan ini tidak dapat diproses.";
  }

  const tokensIn = estimateTokens(barrier.messages.map((m) => m.content).join(" "));
  const maxOut = options?.maxTokens || (category === "tutor" ? 1500 : category === "quiz" ? 2500 : 800);

  const rawResponse = await mistralChatRaw(barrier.messages, {
    temperature: options?.temperature || 0.7,
    maxTokens: maxOut,
  });

  // 🔧 Repair → 🧹 Sanitize → ✂️ Compress
  const mode = options?.category === "tutor" ? "quick" as const : "standard" as const;
  const repaired = repairAIOutput(rawResponse);
  const sanitized = sanitizeAIOutput(repaired);
  const deduped = deduplicateSentences(sanitized);
  const compressed = compressResponse(deduped, mode);
  const finalResponse = truncateToBudget(compressed, maxOut);

  const tokensOut = estimateTokens(finalResponse);
  trackAICost(category, tokensIn, tokensOut);
  setCachedResponse(optimizedMsg, finalResponse, category);

  return finalResponse;
}

export async function smartChatStream(
  messages: { role: string; content: string }[],
  onChunk: (text: string) => void,
  options?: { temperature?: number; maxTokens?: number; category?: string; skipCache?: boolean }
): Promise<string> {
  const category = options?.category || "default";
  const lastMsg = messages[messages.length - 1]?.content || "";
  const optimizedMsg = optimizePrompt(lastMsg);

  // Check cache
  if (!options?.skipCache) {
    const cached = getCachedResponse(optimizedMsg, category);
    if (cached) {
      console.log("[⚡ Cache HIT]", category, `saved ~${estimateTokens(cached)} tokens`);
      // Simulate streaming for cached response
      const words = cached.split(" ");
      for (let i = 0; i < words.length; i++) {
        onChunk((i === 0 ? "" : " ") + words[i]);
        await new Promise((r) => setTimeout(r, 15));
      }
      return cached;
    }
  }

  // 🛡️ Educational barrier — pass full messages for context-aware analysis
  const barrier = buildSafeMessages(optimizedMsg, undefined, messages);
  if (barrier.blocked) {
    console.log("[🛡️ Barrier BLOCKED]", barrier.blockReason);
    const blockText = barrier.messages[0]?.content || "Maaf, pertanyaan ini tidak dapat diproses.";
    onChunk(blockText);
    return blockText;
  }

  const tokensIn = estimateTokens(barrier.messages.map((m) => m.content).join(" "));
  const maxOut = options?.maxTokens || 1200;

  let rawResponse = "";
  await mistralChatStreamRaw(
    barrier.messages,
    (chunk: string) => {
      rawResponse += chunk;
      onChunk(chunk);
    },
    { temperature: options?.temperature || 0.7, maxTokens: maxOut }
  );

  // 🔧 Repair → 🧹 Sanitize → ✂️ Post-process
  const mode = options?.category === "tutor" ? "quick" as const : "standard" as const;
  const repaired = repairAIOutput(rawResponse);
  const sanitized = sanitizeAIOutput(repaired);
  const deduped = deduplicateSentences(sanitized);
  const compressed = compressResponse(deduped, mode);
  const finalResponse = truncateToBudget(compressed, maxOut);

  const tokensOut = estimateTokens(finalResponse);
  trackAICost(category, tokensIn, tokensOut);

  // Cache the compressed version
  setCachedResponse(optimizedMsg, finalResponse, category);

  return finalResponse;
}
