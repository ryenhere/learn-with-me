// ── Premium Formula & Educational Output Renderer ──
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import { Copy, Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useMemo } from "react";

// ── KaTeX CSS ──
import "katex/dist/katex.min.css";

// ── Pre-process: transform raw \[ \] into $ display blocks ──
function preprocessContent(content: string): string {
  return content
    // Convert \[ \] to $$ $$
    .replace(/\\\[/g, "\n$$\n")
    .replace(/\\\]/g, "\n$$\n")
    // Convert \( \) to $ $
    .replace(/\\\(/g, "$")
    .replace(/\\\)/g, "$")
    // Normalize markdown artifacts
    .replace(/─{3,}/g, "\n---\n")
    .replace(/━━{3,}/g, "\n---\n")
    // Clean excessive newlines
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

interface PremiumRendererProps {
  content: string;
  copyable?: boolean;
  maxVisibleChars?: number;
}

export default function PremiumRenderer({ content, copyable = false, maxVisibleChars }: PremiumRendererProps) {
  const [expanded, setExpanded] = useState(maxVisibleChars ? false : true);
  const processed = useMemo(() => preprocessContent(content), [content]);
  const displayContent = maxVisibleChars && !expanded
    ? processed.slice(0, maxVisibleChars) + (processed.length > maxVisibleChars ? "…" : "")
    : processed;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
  };

  return (
    <div className="premium-renderer">
      <div className="prose prose-sm max-w-none prose-headings:text-slate-900 prose-p:text-slate-700 prose-li:text-slate-600 prose-code:text-brand-700 prose-code:bg-brand-50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-strong:text-slate-800 prose-a:text-brand-600 prose-blockquote:border-l-brand-300 prose-blockquote:bg-brand-50/30 prose-blockquote:rounded-r-lg prose-blockquote:px-4 prose-blockquote:py-2 prose-blockquote:text-slate-600 prose-blockquote:not-italic prose-table:rounded-xl prose-table:overflow-hidden prose-table:border prose-table:border-brand-100/50 prose-th:bg-slate-50 prose-th:px-4 prose-th:py-2 prose-th:text-xs prose-th:font-semibold prose-td:px-4 prose-td:py-2 prose-td:text-sm">
        <ReactMarkdown
          remarkPlugins={[remarkMath, remarkGfm]}
          rehypePlugins={[rehypeKatex]}
          components={{
            // ── Custom code block with copy ──
            code({ className, children, ...props }) {
              const isInline = !className;
              if (isInline) {
                return (
                  <code className="bg-brand-50 text-brand-700 px-1.5 py-0.5 rounded text-xs font-mono" {...props}>
                    {children}
                  </code>
                );
              }
              return (
                <div className="relative group my-3">
                  <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-xs font-mono">
                    <code className={className} {...props}>{children}</code>
                  </pre>
                  <button
                    onClick={() => navigator.clipboard.writeText(String(children))}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-700 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-600"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            },
            // ── Premium table ──
            table({ children }) {
              return (
                <div className="overflow-x-auto rounded-xl border border-brand-100/50 my-4">
                  <table className="w-full text-sm">{children}</table>
                </div>
              );
            },
            th({ children }) {
              return <th className="bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 text-left border-b border-brand-100/50">{children}</th>;
            },
            td({ children }) {
              return <td className="px-4 py-2 text-xs text-slate-600 border-b border-brand-100/20">{children}</td>;
            },
            // ── Premium heading ──
            h2({ children }) {
              return <h2 className="text-base font-bold text-slate-900 mt-6 mb-3 flex items-center gap-2">{children}</h2>;
            },
            h3({ children }) {
              return <h3 className="text-sm font-semibold text-slate-800 mt-4 mb-2 flex items-center gap-1.5"><Lightbulb className="h-4 w-4 text-brand-400" />{children}</h3>;
            },
            // ── Premium horizontal rule ──
            hr() {
              return <hr className="my-4 border-brand-100/50" />;
            },
            // ── Blockquote as insight card ──
            blockquote({ children }) {
              return (
                <blockquote className="border-l-3 border-brand-400 bg-brand-50/40 rounded-r-xl px-4 py-3 my-3 text-sm text-brand-800 italic">
                  {children}
                </blockquote>
              );
            },
          }}
        >
          {displayContent}
        </ReactMarkdown>
      </div>

      {/* Expand/Collapse */}
      {maxVisibleChars && processed.length > maxVisibleChars && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-2 px-3 py-1 rounded-lg text-xs font-medium text-brand-600 hover:bg-brand-50 flex items-center gap-1 transition-colors"
        >
          {expanded ? <><ChevronUp className="h-3.5 w-3.5" /> Ringkas</> : <><ChevronDown className="h-3.5 w-3.5" /> Selengkapnya</>}
        </button>
      )}

      {/* Copy button */}
      {copyable && (
        <button
          onClick={handleCopy}
          className="mt-1.5 px-2.5 py-1 rounded-lg text-[10px] text-slate-400 hover:text-brand-500 hover:bg-brand-50 flex items-center gap-1 transition-colors"
        >
          <Copy className="h-3 w-3" /> Salin
        </button>
      )}
    </div>
  );
}

// ── Mini formula card (for inline use) ──
export function FormulaCard({
  title,
  equation,
  variables,
  example,
  insight,
}: {
  title: string;
  equation: string;
  variables?: { symbol: string; meaning: string }[];
  example?: string;
  insight?: string;
}) {
  return (
    <div className="rounded-2xl border border-brand-100/50 bg-gradient-to-b from-white to-brand-50/20 p-5 my-4 shadow-sm">
      <h4 className="text-sm font-bold text-slate-800 mb-3">{title}</h4>

      {/* Formula */}
      <div className="flex items-center justify-center py-4 bg-white rounded-xl border border-brand-100/30 mb-4">
        <div className="text-lg font-semibold text-slate-900">
          <ReactMarkdown
            remarkPlugins={[remarkMath]}
            rehypePlugins={[rehypeKatex]}
          >
            {`$$${equation}$$`}
          </ReactMarkdown>
        </div>
      </div>

      {/* Variables */}
      {variables && variables.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] font-semibold text-slate-500 uppercase mb-2">Keterangan</p>
          <div className="grid grid-cols-2 gap-1.5">
            {variables.map((v, i) => (
              <div key={i} className="flex items-center gap-2 text-xs bg-slate-50 rounded-lg px-3 py-1.5">
                <span className="font-mono font-bold text-brand-700">{v.symbol}</span>
                <span className="text-slate-500">{v.meaning}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Example */}
      {example && (
        <div className="bg-amber-50/50 rounded-xl p-3 mb-3 text-xs text-amber-800">
          <span className="font-semibold">📝 Contoh:</span> {example}
        </div>
      )}

      {/* Insight */}
      {insight && (
        <div className="bg-brand-50/60 rounded-xl p-3 text-xs text-brand-800 flex items-start gap-2">
          <Lightbulb className="h-3.5 w-3.5 text-brand-500 flex-shrink-0 mt-0.5" />
          <span>{insight}</span>
        </div>
      )}
    </div>
  );
}
