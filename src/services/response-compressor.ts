// ── Readability-First AI Output Compression ──
// Reduces tokens while preserving complete words, spacing, and structure.

export const TOKEN_BUDGETS: Record<string, number> = {
  free_quick: 200,
  free_standard: 300,
  pro_quick: 300,
  pro_standard: 500,
  pro_detailed: 800,
};

const FILLER_PATTERNS = [
  /(tentunya|perlu diketahui bahwa|pada dasarnya|sebagai tambahan|perlu diingat bahwa|dapat dikatakan bahwa|bisa disimpulkan bahwa)\s*[,.]?\s*/gi,
  /(saya harap penjelasan ini|semoga membantu|jangan ragu untuk bertanya|silakan tanya jika ada|jika ada pertanyaan|feel free to ask).*$/gim,
  /(dengan kata lain|dalam hal ini|oleh karena itu)\s*[,.]?\s*/gi,
  /(seperti yang telah dijelaskan|seperti disebutkan sebelumnya|sebagaimana telah dibahas).*$/gim,
];

// ── NEW: Repair broken AI output ──
export function repairAIOutput(text: string): string {
  let repaired = text.trim();

  // Fix merged words (lowercase→Uppercase without space: "StatistFisika" → "Statistika\nFisika")
  repaired = repaired.replace(/([a-z])([A-Z\u00C0-\u024F])/g, "$1 $2");

  // Fix lowercase word touching uppercase: "StatistFisika"
  repaired = repaired.replace(/([a-z])([A-Z])/g, "$1 $2");

  // Fix broken bullet points: lines starting with "-word" → "- word"
  repaired = repaired.replace(/^(-|\•)([^\s\-•])/gm, "$1 $2");

  // Fix double spaces
  repaired = repaired.replace(/ {2,}/g, " ");

  // Fix space-before-period: "text ." → "text."
  repaired = repaired.replace(/\s+\./g, ".");

  // Fix space-before-comma
  repaired = repaired.replace(/\s+,/g, ",");

  // Normalize line breaks: max 2 consecutive
  repaired = repaired.replace(/\n{3,}/g, "\n\n");

  // Remove trailing partial words (words cut mid-stream: "Pemrogra")
  repaired = repaired.replace(/\b[a-z]{1,3}\s*$/i, "");

  // Restore markdown heading spacing: "##Title" → "## Title"
  repaired = repaired.replace(/^(#{1,6})([^\s#])/gm, "$1 $2");

  return repaired.trim();
}

// ── Safe truncation (never cuts words or markdown) ──
export function safeTruncate(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;

  const truncated = text.slice(0, maxChars);

  // Find best cut point (prefer: sentence end > newline > word boundary)
  const lastPeriod = truncated.lastIndexOf(".");
  const lastExcl = truncated.lastIndexOf("!");
  const lastQ = truncated.lastIndexOf("?");
  const lastNewline = truncated.lastIndexOf("\n");
  const lastSpace = truncated.lastIndexOf(" ");

  const cutPoints = [lastPeriod, lastExcl, lastQ, lastNewline, lastSpace].filter((p) => p > maxChars * 0.5);
  const bestCut = Math.max(...cutPoints);

  if (bestCut > 0) {
    return truncated.slice(0, bestCut + 1).trim();
  }

  // Fallback: cut at last space (word boundary)
  if (lastSpace > maxChars * 0.5) {
    return truncated.slice(0, lastSpace).trim() + "…";
  }

  return truncated.trim() + "…";
}

// ── Compress response while preserving readability ──
export function compressResponse(text: string, mode: "quick" | "standard" | "detailed" = "quick"): string {
  let compressed = repairAIOutput(text);

  // Strip filler
  for (const pattern of FILLER_PATTERNS) {
    compressed = compressed.replace(pattern, "");
  }

  // Split into paragraphs (preserve structure)
  const paragraphs = compressed.split(/\n\s*\n/).filter((p) => p.trim().length > 0);

  // Deduplicate paragraphs
  const seen = new Set<string>();
  const uniqueParagraphs = paragraphs.filter((p) => {
    const key = p.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Limit by mode (but keep complete paragraphs)
  const limits = { quick: 2, standard: 5, detailed: 12 };
  const maxParagraphs = limits[mode] || 5;
  const limitedParas = uniqueParagraphs.slice(0, maxParagraphs);

  // For quick mode: also limit sentences within the first paragraph
  if (mode === "quick" && limitedParas.length > 0) {
    const sentences = limitedParas[0].match(/[^.!?]+[.!?]+/g);
    if (sentences && sentences.length > 4) {
      limitedParas[0] = sentences.slice(0, 4).join(" ").trim();
    }
  }

  let result = limitedParas.join("\n\n").trim();

  // Hard word cap (for extreme safety)
  const words = result.split(/\s+/).filter(Boolean);
  const wordCaps = { quick: 120, standard: 250, detailed: 500 };
  if (words.length > wordCaps[mode]) {
    result = words.slice(0, wordCaps[mode]).join(" ");
    // Ensure we end at a sentence boundary
    const lastPeriod = result.lastIndexOf(".");
    if (lastPeriod > result.length * 0.6) {
      result = result.slice(0, lastPeriod + 1).trim();
    }
  }

  return result.trim();
}

// ── Progressive disclosure ──
export interface ProgressiveResponse {
  quick: string;
  standard: string;
  detailed: string;
}

export function splitProgressive(text: string): ProgressiveResponse {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const cleaned = sentences.map((s) => s.trim()).filter(Boolean);
  return {
    quick: cleaned.slice(0, 3).join(" "),
    standard: cleaned.slice(0, 6).join(" "),
    detailed: cleaned.join(" "),
  };
}

// ── Token budget helper ──
export function truncateToBudget(text: string, maxTokens: number): string {
  const repaired = repairAIOutput(text);
  const estimatedTokens = Math.ceil(repaired.length / 4);
  if (estimatedTokens <= maxTokens) return repaired;
  const maxChars = maxTokens * 4;
  return safeTruncate(repaired, maxChars);
}

export function getTokenBudget(isPro: boolean, mode: "quick" | "standard" | "detailed" = "quick"): number {
  const plan = isPro ? "pro" : "free";
  const key = `${plan}_${mode}`;
  return TOKEN_BUDGETS[key] || TOKEN_BUDGETS.free_quick;
}

export function injectConciseness(systemPrompt: string, mode: "quick" | "standard" | "detailed" = "quick"): string {
  const instructions: Record<string, string> = {
    quick: "\n\nJAWAB SINGKAT: 3-4 kalimat. Bullet points. Jangan beri contoh panjang. Tetap gunakan kata lengkap, jangan potong kalimat.",
    standard: "\n\nJawab jelas & ringkas. 5-7 kalimat. Satu contoh singkat jika relevan. Struktur rapi.",
    detailed: "\n\nJawab lengkap tapi padat. Gunakan heading & bullet. Hindari pengulangan. Jaga readability.",
  };
  return systemPrompt + (instructions[mode] || instructions.quick);
}

export function processStreamChunk(chunk: string): string {
  return chunk;
}

export function buildExpansionPrompt(originalQuestion: string, previousAnswer: string): string {
  return `Pertanyaan: "${originalQuestion}"\nJawaban sebelumnya: "${previousAnswer}"\nBerikan penjelasan LEBIH DETAIL dengan contoh spesifik. Fokus kedalaman, bukan pengulangan.`;
}
