import { useState, useEffect } from "react";
import AppLayout from "../components/AppLayout";
import { useSubscription } from "../context/SubscriptionContext";
import { useUsage } from "../context/UsageContext";
import { smartChat } from "../services/ai-optimizer";
import UpgradeModal from "../components/UpgradeModal";
import { Loader2, Clock, Trophy, AlertCircle, Crown, CheckCircle2, XCircle, ArrowRight } from "lucide-react";

interface Question { id: number; question: string; options: string[]; correct: number; explanation: string; }

const DIFFICULTY = ["Mudah", "Menengah", "Sulit"];

export default function ExamSimulator() {
  const { canAccess } = useSubscription();
  const { useFeature, canUse: canUseFeature } = useUsage();
  const [stage, setStage] = useState<"setup" | "generating" | "playing" | "result">("setup");
  const [subject, setSubject] = useState("Matematika");
  const [difficulty, setDifficulty] = useState("Menengah");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(600);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);

  useEffect(() => { if (stage === "playing" && timeLeft > 0) { const t = setInterval(() => setTimeLeft((p) => { if (p <= 1) { setStage("result"); clearInterval(t); return 0; } return p - 1; }), 1000); return () => clearInterval(t); } }, [stage, timeLeft]);

  const startExam = async () => {
    if (!canAccess("master")) { setShowUpgrade(true); return; }
    if (!canUseFeature("quiz")) { setShowUpgrade(true); return; }
    setLoading(true); setError("");
    try {
      const prompt = `Buat 5 soal pilihan ganda "${subject}" tingkat ${difficulty} untuk ujian simulasi. Output JSON array: [{question, options:[4], correct:0, explanation}]. Bahasa Indonesia. HANYA JSON.`;
      const raw = await smartChat([{ role: "user", content: prompt }], { temperature: 0.8, maxTokens: 2500, category: "quiz", skipCache: true });
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setQuestions(parsed); setStage("playing"); setCurrentQ(0); setAnswers({}); setTimeLeft(600); useFeature("quiz");
    } catch (err: any) { setError(err.message || "Gagal."); setLoading(true); }
    finally { setLoading(false); }
  };

  const answer = (idx: number) => { if (answers[currentQ] !== undefined) return; setAnswers({ ...answers, [currentQ]: idx }); };
  const next = () => { if (currentQ < questions.length - 1) setCurrentQ((p) => p + 1); else setStage("result"); };

  if (stage === "result") {
    const score = Object.entries(answers).filter(([i, a]) => questions[Number(i)]?.correct === a).length;
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto text-center space-y-6 animate-in py-8">
          <Trophy className="h-16 w-16 text-amber-500 mx-auto" />
          <h2 className="text-3xl font-bold text-slate-900">Ujian Selesai!</h2>
          <p className="text-5xl font-extrabold gradient-text">{score}/{questions.length}</p>
          <div className="flex gap-3 justify-center"><span className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-medium flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" />Benar: {score}</span><span className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-medium flex items-center gap-1.5"><XCircle className="h-4 w-4" />Salah: {questions.length - score}</span></div>
          <button onClick={() => setStage("setup")} className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold">Ujian Baru</button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="AI Exam Simulator" />
      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-slate-900">AI Exam Simulator</h1><p className="text-sm text-slate-500 mt-1">Simulasi ujian real-time dengan timer & analisis skor</p></div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-700"><Crown className="h-3.5 w-3.5" /> Master</div>
        </div>
        {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700"><AlertCircle className="h-4 w-4" />{error}</div>}
        {stage === "setup" && (
          <div className="glass-card p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-medium text-slate-600 mb-1.5 block">Mata Pelajaran</label><input value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" /></div>
              <div><label className="text-xs font-medium text-slate-600 mb-1.5 block">Kesulitan</label><div className="flex gap-2">{DIFFICULTY.map((d) => <button key={d} onClick={() => setDifficulty(d)} className={`flex-1 py-2 rounded-lg text-xs font-medium ${difficulty === d ? "bg-brand-50 text-brand-700 border border-brand-300" : "bg-slate-50 text-slate-500 border border-slate-200"}`}>{d}</button>)}</div></div>
            </div>
            <button onClick={startExam} disabled={loading} className="w-full gradient-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Membuat Soal...</> : "Mulai Ujian • 10 Menit"}</button>
          </div>
        )}
        {stage === "playing" && questions[currentQ] && (
          <div className="space-y-6">
            <div className="flex items-center justify-between"><span className="text-sm font-medium">Soal {currentQ + 1}/{questions.length}</span><span className={`text-sm font-bold flex items-center gap-1.5 ${timeLeft < 60 ? "text-red-500" : "text-slate-600"}`}><Clock className="h-4 w-4" />{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}</span></div>
            <div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} /></div>
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-5">{questions[currentQ].question}</h3>
              <div className="space-y-3">
                {questions[currentQ].options.map((opt, i) => { const sel = answers[currentQ] === i; const isCorrect = questions[currentQ].correct === i; return (
                  <button key={i} onClick={() => answer(i)} className={`w-full text-left p-3.5 rounded-xl border-2 transition-all ${answers[currentQ] !== undefined ? (isCorrect ? "border-emerald-300 bg-emerald-50" : sel ? "border-red-300 bg-red-50" : "border-slate-200 opacity-60") : "border-slate-200 hover:border-brand-300"}`}>
                    <div className="flex items-center gap-3"><span className="h-7 w-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold">{String.fromCharCode(65 + i)}</span><span className="text-sm">{opt}</span></div>
                  </button>
                );})}
              </div>
              {answers[currentQ] !== undefined && <button onClick={next} className="mt-5 w-full gradient-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">{currentQ < questions.length - 1 ? <><ArrowRight className="h-4 w-4" /> Lanjut</> : "Lihat Hasil"}</button>}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
