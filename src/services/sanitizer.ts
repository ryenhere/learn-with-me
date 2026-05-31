// ── AI Response Sanitization & Validation Layer ──
// Cleans all AI outputs before rendering to ensure stability

// ── Strip malformed artifacts ──
export function sanitizeAIOutput(text: string): string {
  if (!text || typeof text !== "string") return "";

  let cleaned = text
    // Remove raw LaTeX delimiters that KaTeX would choke on
    .replace(/\\\[\\\]/g, "")
    .replace(/\\\(\\\)/g, "")
    // Remove undefined/null/NaN artifacts
    .replace(/\bundefined\b/gi, "")
    .replace(/\bNaN\b/gi, "")
    .replace(/\[object Object\]/gi, "")
    .replace(/\[object Array\]/gi, "")
    // Normalize excessive newlines
    .replace(/\n{4,}/g, "\n\n\n")
    // Remove empty math blocks
    .replace(/\$\$\s*\$\$/g, "")
    // Strip HTML tags that might be raw output
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    // Collapse multiple spaces
    .replace(/ {3,}/g, "  ")
    .trim();

  return cleaned;
}

// ── Validate JSON from AI ──
export function safeJSONParse(raw: string): any {
  const cleaned = raw
    .replace(/```json\n?/gi, "")
    .replace(/```\n?/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (e1) {
    // Try to extract JSON array/object
    const match = cleaned.match(/\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {}
    }
    const objMatch = cleaned.match(/\{[\s\S]*\}/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[0]);
      } catch {}
    }
    return null;
  }
}

// ── Validate markdown safety ──
export function sanitizeMarkdown(text: string): string {
  return text
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .replace(/data:text\/html/gi, "");
}

// ── Truncate safely (never cut mid-markdown token) ──
export function safeTruncate(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const truncated = text.slice(0, maxChars);
  const lastSpace = truncated.lastIndexOf(" ");
  const lastNewline = truncated.lastIndexOf("\n");
  const lastPeriod = truncated.lastIndexOf(".");
  const cutPoint = Math.max(lastPeriod, lastSpace, lastNewline);
  if (cutPoint > maxChars * 0.6) return truncated.slice(0, cutPoint + 1) + "…";
  return truncated + "…";
}

// ── Deduplicate sentences ──
export function deduplicateSentences(text: string): string {
  const sentences = text.match(/[^.!?]+[.!?]+/g);
  if (!sentences || sentences.length < 3) return text;
  const seen = new Set<string>();
  return sentences
    .filter((s) => {
      const normalized = s.trim().toLowerCase();
      if (seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    })
    .join(" ");
}

// ── Full sanitize pipeline ──
export function fullSanitize(text: string): string {
  return sanitizeMarkdown(deduplicateSentences(sanitizeAIOutput(text)));
}

// ── NEW: Fix broken words & formatting before rendering ──
export function repairText(text: string): string {
  let repaired = text.trim();

  // Fix merged words: "StatistFisika" → "Statistika\nFisika"
  repaired = repaired.replace(/([a-z])([A-Z\u00C0-\u024F])/g, "$1 $2");

  // Fix broken bullet points
  repaired = repaired.replace(/^(-|\•)([^\s\-•])/gm, "$1 $2");

  // Fix double spaces
  repaired = repaired.replace(/ {2,}/g, " ");

  // Fix space-before-punctuation
  repaired = repaired.replace(/\s+\./g, ".");
  repaired = repaired.replace(/\s+,/g, ",");

  // Normalize line breaks
  repaired = repaired.replace(/\n{3,}/g, "\n\n");

  // Restore markdown heading spacing
  repaired = repaired.replace(/^(#{1,6})([^\s#])/gm, "$1 $2");

  return repaired.trim();
}
