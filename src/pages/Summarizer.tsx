import { useState } from "react";
import { motion } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { summarize } from "../services/mistral";
import {
  FileText,
  Sparkles,
  Copy,
  RotateCcw,
  BookOpen,
  ListChecks,
  FileCheck,
  Zap,
  AlertCircle,
} from "lucide-react";

const modes = [
  { id: "quick", name: "Quick Summary", icon: Zap, desc: "Rangkuman singkat 2-3 paragraf" },
  { id: "exam", name: "Exam Notes", icon: FileCheck, desc: "Catatan siap ujian dengan poin penting" },
  { id: "bullet", name: "Bullet Points", icon: ListChecks, desc: "Poin-poin terstruktur" },
  { id: "detailed", name: "Detailed Summary", icon: BookOpen, desc: "Rangkuman lengkap dengan detail" },
];

export default function Summarizer() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState("quick");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSummarize = async () => {
    if (!text.trim()) {
      setError("Silakan masukkan teks terlebih dahulu.");
      return;
    }
    if (text.trim().length < 100) {
      setError("Teks terlalu pendek. Minimal 100 karakter untuk hasil terbaik.");
      return;
    }

    setError("");
    setSummary("");
    setLoading(true);

    try {
      const result = await summarize(text, mode as "quick" | "exam" | "bullet" | "detailed");
      setSummary(result);
    } catch (err: any) {
      setError(err.message || "Gagal meringkas. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setText("");
    setSummary("");
    setError("");
  };

  const copySummary = () => {
    navigator.clipboard.writeText(summary);
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Summarizer</h1>
          <p className="text-sm text-slate-500 mt-1">
            Ubah materi panjang menjadi rangkuman singkat — didukung Mistral AI
          </p>
        </div>

        {/* Mode Selection */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => { setMode(m.id); if (summary) setSummary(""); }}
              className={`p-4 rounded-xl border text-left transition-all ${
                mode === m.id
                  ? "border-brand-300 bg-brand-50 shadow-sm"
                  : "border-brand-100/50 bg-white hover:bg-slate-50"
              }`}
            >
              <m.icon className={`h-5 w-5 mb-2 ${mode === m.id ? "text-brand-600" : "text-slate-400"}`} />
              <div className={`text-sm font-semibold ${mode === m.id ? "text-brand-800" : "text-slate-700"}`}>{m.name}</div>
              <div className="text-xs text-slate-400 mt-0.5">{m.desc}</div>
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
            <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {/* Input */}
        {!summary && (
          <div className="glass-card p-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Paste materi atau teks yang ingin dirangkum:
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste teks di sini... (minimal 100 kata untuk hasil terbaik)"
              rows={10}
              className="w-full rounded-xl border border-brand-100/50 bg-slate-50 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent resize-none transition-all"
            />
            <div className="flex items-center gap-3 mt-4">
              <button
                onClick={handleSummarize}
                disabled={loading}
                className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                {loading ? "Meringkas..." : "Summarize with AI"}
              </button>
              <button
                onClick={() =>
                  setText(
                    "Fotosintesis adalah proses biokimia pada tumbuhan hijau yang mengubah energi cahaya matahari menjadi energi kimia berupa glukosa. Proses ini terjadi di kloroplas melalui dua tahap utama: reaksi terang yang menghasilkan ATP dan NADPH, serta reaksi gelap (Siklus Calvin) yang memfiksasi CO₂ menjadi glukosa. Fotosintesis menghasilkan oksigen sebagai produk sampingan dan merupakan fondasi rantai makanan di bumi. Faktor-faktor yang mempengaruhi fotosintesis meliputi intensitas cahaya, konsentrasi karbon dioksida, suhu, dan ketersediaan air. Tumbuhan C4 dan CAM memiliki adaptasi khusus untuk mengurangi fotorespirasi dan meningkatkan efisiensi fotosintesis di lingkungan yang keras."
                  )
                }
                className="text-xs text-brand-600 font-medium hover:underline"
              >
                Coba contoh teks →
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-8 flex flex-col items-center">
            <div className="h-12 w-12 rounded-full bg-brand-100 flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-brand-500 animate-pulse" />
            </div>
            <p className="text-slate-600 font-medium">Mistral AI sedang meringkas...</p>
            <p className="text-xs text-slate-400 mt-1">Mohon tunggu sebentar</p>
          </motion.div>
        )}

        {/* Result */}
        {summary && !loading && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-slate-800">{modes.find((m) => m.id === mode)?.name}</span>
                  <span className="text-xs text-slate-400 ml-2">• {summary.length} karakter</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={copySummary} className="p-2 text-slate-400 hover:text-brand-500 rounded-lg transition-colors" title="Copy">
                  <Copy className="h-4 w-4" />
                </button>
                <button onClick={handleReset} className="p-2 text-slate-400 hover:text-red-500 rounded-lg transition-colors" title="Reset">
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="glass-card p-6">
              <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">{summary}</pre>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
