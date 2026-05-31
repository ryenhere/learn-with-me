import { useState } from "react";
import { motion } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { useSubscription } from "../context/SubscriptionContext";
import { useUsage } from "../context/UsageContext";
import { smartChat } from "../services/ai-optimizer";
import UpgradeModal from "../components/UpgradeModal";
import { Loader2, Brain, AlertCircle, Crown, Eye } from "lucide-react";
import PremiumRenderer from "../components/PremiumRenderer";

export default function CognitiveMirror() {
  const { canAccess } = useSubscription();
  const { useFeature, canUse: canUseFeature } = useUsage();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);

  const handleAnalyze = async () => {
    if (!canAccess("master")) { setShowUpgrade(true); return; }
    if (!canUseFeature("chat")) { setShowUpgrade(true); return; }

    setAnalyzing(true);
    setError("");
    setResult("");
    try {
      const prompt = `Kamu adalah AI Cognitive Mirror™. Buat laporan analisis kepribadian belajar dalam format markdown:

## 🧠 Profil Belajar
[Deskripsikan tipe pembelajar — visual/auditori/kinestetik/reading]

## 📊 Pola Fokus
[Estimasi kapan user paling fokus belajar, durasi optimal]

## 🎯 Kekuatan
[3 kekuatan utama]

## ⚠️ Area Pengembangan
[3 area yang perlu ditingkatkan]

## 💡 Rekomendasi Personal
[3 rekomendasi konkret]

Gunakan Bahasa Indonesia santai. Personal dan insightful.`;

      const raw = await smartChat([{ role: "user", content: prompt }], { temperature: 0.8, maxTokens: 1500, category: "tutor", skipCache: true });
      setResult(raw);
      useFeature("chat");
    } catch (err: any) {
      setError(err.message || "Gagal menganalisis.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <AppLayout>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="AI Cognitive Mirror™" />
      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-slate-900">AI Cognitive Mirror™</h1><p className="text-sm text-slate-500 mt-1">AI menganalisis pola belajar & membuat profil kepribadian belajarmu</p></div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-700"><Crown className="h-3.5 w-3.5" /> Master</div>
        </div>
        {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700"><AlertCircle className="h-4 w-4" />{error}</div>}
        <div className="glass-card p-8 text-center">
          <div className="h-16 w-16 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-4"><Brain className="h-8 w-8 text-amber-600" /></div>
          <h2 className="text-lg font-bold text-slate-800 mb-2">Analisis Kepribadian Belajar</h2>
          <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">AI akan menganalisis pola belajarmu dan membuat profil kepribadian belajar yang personal.</p>
          <button onClick={handleAnalyze} disabled={analyzing} className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 mx-auto">
            {analyzing ? <><Loader2 className="h-4 w-4 animate-spin" /> Menganalisis...</> : <><Eye className="h-4 w-4" /> Mulai Analisis</>}
          </button>
        </div>
        {result && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}><div className="glass-card p-6"><PremiumRenderer content={result} copyable /></div></motion.div>}
      </div>
    </AppLayout>
  );
}
