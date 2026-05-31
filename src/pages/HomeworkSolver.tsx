import { useState } from "react";
import { motion } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { useUsage } from "../context/UsageContext";
import UpgradeModal from "../components/UpgradeModal";
import { smartChat } from "../services/ai-optimizer";
import {
  Loader2, AlertCircle, Crown, Lightbulb, FileText, Camera, Mic, CheckCircle2,
} from "lucide-react";

export default function HomeworkSolver() {
  const { useFeature, canUse } = useUsage();
  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState("Matematika");
  const [solution, setSolution] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [limitHit, setLimitHit] = useState(false);

  const handleSolve = async () => {
    if (!question.trim()) { setError("Masukkan soal terlebih dahulu."); return; }
    if (limitHit) { setShowUpgrade(true); return; }
    if (!canUse("chat")) { setLimitHit(true); setShowUpgrade(true); return; }

    setLoading(true);
    setError("");
    setSolution("");
    try {
      const prompt = `Kamu adalah AI Homework Solver. Jawab soal berikut dengan format MARKDOWN:

## Jawaban
[Jawaban singkat]

## Langkah Penyelesaian
1. [Langkah 1]
2. [Langkah 2]
3. [Langkah 3]
...

## Penjelasan
[Penjelasan konsep dalam Bahasa Indonesia yang mudah dipahami]

## Tips
[Tip belajar terkait topik ini]

Mata Pelajaran: ${subject}
Soal: ${question}

Gunakan Bahasa Indonesia yang santai dan mudah dipahami.`;

      const raw = await smartChat([{ role: "user", content: prompt }], { temperature: 0.3, maxTokens: 2048, category: "tutor" });
      setSolution(raw);
      useFeature("chat");
    } catch (err: any) {
      setError(err.message || "Gagal menyelesaikan soal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="AI Homework Solver" />

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">AI Homework Solver</h1>
            <p className="text-sm text-slate-500 mt-1">Unggah soal & dapatkan jawaban + penjelasan step-by-step</p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-700">
            <Crown className="h-3.5 w-3.5" /> Premium
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="h-4 w-4" />{error}
            <button onClick={() => setError("")} className="ml-auto text-red-400">✕</button>
          </div>
        )}

        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-medium text-slate-600">Mata Pelajaran:</label>
            <select value={subject} onChange={(e) => setSubject(e.target.value)} className="px-3 py-2 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200">
              {["Matematika", "Fisika", "Kimia", "Biologi", "Ekonomi", "Bahasa Indonesia", "Bahasa Inggris", "Sejarah", "Geografi"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Soal / Pertanyaan</label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Tulis atau paste soal kamu di sini...&#10;&#10;Contoh: Sebuah mobil bergerak dengan kecepatan 20 m/s selama 10 detik. Berapa jarak yang ditempuh?"
              rows={5}
              className="w-full rounded-xl border border-brand-100/50 bg-slate-50 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 resize-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-brand-100/50 text-sm text-slate-500 hover:bg-slate-50">
              <Camera className="h-4 w-4" /> Foto Soal
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-brand-100/50 text-sm text-slate-500 hover:bg-slate-50">
              <Mic className="h-4 w-4" /> Voice Input
            </button>
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-brand-100/50 text-sm text-slate-500 hover:bg-slate-50">
              <FileText className="h-4 w-4" /> Upload PDF
            </button>
            <button onClick={handleSolve} disabled={loading || !question.trim()} className="gradient-btn px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ml-auto disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lightbulb className="h-4 w-4" />}
              {loading ? "Memproses..." : "Selesaikan"}
            </button>
          </div>
        </div>

        {loading && (
          <div className="glass-card p-8 text-center">
            <Loader2 className="h-10 w-10 text-brand-500 animate-spin mx-auto mb-3" />
            <p className="text-slate-600 font-medium">AI sedang mengerjakan soal...</p>
            <p className="text-xs text-slate-400 mt-1">Menganalisis & menyusun langkah penyelesaian</p>
          </div>
        )}

        {solution && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-brand-100/50">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="font-semibold text-slate-800">Solusi</span>
                <span className="text-xs text-slate-400 ml-auto">{subject}</span>
              </div>
              <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">{solution}</pre>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
