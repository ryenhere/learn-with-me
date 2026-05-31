import { useState } from "react";
import { motion } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { useUsage } from "../context/UsageContext";
import UpgradeModal from "../components/UpgradeModal";
import { smartChat } from "../services/ai-optimizer";
import {
  Route, Target, Sparkles, Loader2, Calendar, CheckCircle2, Clock, BookOpen, Trophy, AlertCircle, Crown,
} from "lucide-react";

export default function StudyRoadmap() {
  const { useFeature, canUse } = useUsage();
  const [target, setTarget] = useState("UTBK 2027");
  const [weakSubject, setWeakSubject] = useState("Fisika");
  const [studyTime, setStudyTime] = useState("2 jam/hari");
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [limitHit, setLimitHit] = useState(false);

  const handleGenerate = async () => {
    if (limitHit) { setShowUpgrade(true); return; }
    if (!canUse("summary")) { setLimitHit(true); setShowUpgrade(true); return; }

    setLoading(true);
    setError("");
    try {
      const prompt = `Buat study roadmap untuk persiapan "${target}". Mapel lemah: ${weakSubject}. Waktu belajar: ${studyTime}.

Output dalam format JSON dengan struktur:
{
  "roadmap": [
    { "week": "Minggu 1", "focus": "Topik fokus", "tasks": [{"day": "Senin", "task": "...", "time": "08:00-09:30"}], "milestone": "Target minggu ini" }
  ],
  "tips": ["tip 1", "tip 2"],
  "estimatedCompletion": "Estimasi selesai"
}

Gunakan Bahasa Indonesia. Output HANYA JSON.`;

      const raw = await smartChat(
        [{ role: "user", content: prompt }],
        { temperature: 0.7, maxTokens: 4096, category: "summary", skipCache: true }
      );
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setRoadmap(parsed);
      useFeature("summary");
    } catch (err: any) {
      setError(err.message || "Gagal generate roadmap.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="AI Study Roadmap" />

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">AI Study Roadmap</h1>
            <p className="text-sm text-slate-500 mt-1">AI buatkan rencana belajar personal berdasarkan target kamu</p>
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

        <div className="glass-card p-6 grid sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Target Ujian</label>
            <input value={target} onChange={(e) => setTarget(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Mapel Lemah</label>
            <input value={weakSubject} onChange={(e) => setWeakSubject(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Waktu Belajar</label>
            <input value={studyTime} onChange={(e) => setStudyTime(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
          </div>
        </div>

        <button onClick={handleGenerate} disabled={loading} className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 mx-auto">
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</> : <><Sparkles className="h-4 w-4" /> Generate Roadmap AI</>}
        </button>

        {roadmap && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center gap-2">
              <Route className="h-5 w-5 text-brand-500" />
              <h2 className="font-semibold text-slate-900">Roadmap: {target}</h2>
            </div>

            <div className="space-y-3">
              {roadmap.roadmap?.map((week: any, i: number) => (
                <div key={i} className="glass-card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                      <Target className="h-4 w-4 text-brand-500" /> {week.week}
                    </h3>
                    <span className="text-xs text-brand-600 font-medium bg-brand-50 px-2.5 py-1 rounded-full">{week.focus}</span>
                  </div>
                  <div className="space-y-2">
                    {week.tasks?.map((t: any, j: number) => (
                      <div key={j} className="flex items-center gap-3 text-sm bg-slate-50 rounded-xl p-2.5">
                        <CheckCircle2 className="h-4 w-4 text-slate-300" />
                        <span className="flex-1 text-slate-700">{t.day}: {t.task}</span>
                        <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="h-3 w-3" />{t.time}</span>
                      </div>
                    ))}
                  </div>
                  {week.milestone && (
                    <div className="mt-3 pt-3 border-t border-brand-100/50 flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                      <Trophy className="h-3.5 w-3.5" /> Milestone: {week.milestone}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {roadmap.tips && (
              <div className="glass-card p-5">
                <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-brand-500" /> Tips Belajar
                </h3>
                <ul className="space-y-2">
                  {roadmap.tips.map((tip: string, i: number) => (
                    <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                      <span className="text-brand-500 mt-1">•</span> {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {roadmap.estimatedCompletion && (
              <p className="text-center text-sm text-slate-500 flex items-center justify-center gap-1">
                <Calendar className="h-4 w-4" /> Estimasi selesai: {roadmap.estimatedCompletion}
              </p>
            )}
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
