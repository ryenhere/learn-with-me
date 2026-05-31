import { useState } from "react";
import AppLayout from "../components/AppLayout";
import { useSubscription } from "../context/SubscriptionContext";
import { useUsage } from "../context/UsageContext";
import { smartChat } from "../services/ai-optimizer";
import UpgradeModal from "../components/UpgradeModal";
import { Loader2, Target, AlertCircle, Crown } from "lucide-react";
import PremiumRenderer from "../components/PremiumRenderer";

export default function WeaknessPrediction() {
  const { canAccess } = useSubscription();
  const { useFeature, canUse: canUseFeature } = useUsage();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);

  const handleAnalyze = async () => {
    if (!canAccess("pro")) { setShowUpgrade(true); return; }
    if (!canUseFeature("chat")) { setShowUpgrade(true); return; }
    setAnalyzing(true); setError(""); setResult("");
    try {
      const raw = await smartChat([{ role: "user", content: `Kamu adalah AI Weakness Prediction™. Analisis dan prediksi kelemahan belajar user. Format markdown:\n## 🔮 Prediksi Kelemahan\n[3 kelemahan yang mungkin muncul]\n## ⚡ Risiko Terbesar\n[Area paling berisiko]\n## 🛡️ Strategi Pencegahan\n[3 strategi konkret]\n## 📈 Proyeksi Perbaikan\n[Timeline perbaikan]. Bahasa Indonesia. Insightful.` }], { temperature: 0.8, maxTokens: 1500, category: "tutor", skipCache: true });
      setResult(raw); useFeature("chat");
    } catch (err: any) { setError(err.message || "Gagal menganalisis."); }
    finally { setAnalyzing(false); }
  };

  return (
    <AppLayout>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="AI Weakness Prediction™" />
      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-slate-900">AI Weakness Prediction™</h1><p className="text-sm text-slate-500 mt-1">AI prediksi kelemahan belajar sebelum menjadi masalah serius</p></div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-700"><Crown className="h-3.5 w-3.5" /> Pro</div>
        </div>
        {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700"><AlertCircle className="h-4 w-4" />{error}</div>}
        <div className="glass-card p-8 text-center">
          <div className="h-16 w-16 rounded-2xl bg-rose-100 flex items-center justify-center mx-auto mb-4"><Target className="h-8 w-8 text-rose-600" /></div>
          <h2 className="text-lg font-bold text-slate-800 mb-2">Prediksi Kelemahan</h2>
          <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">AI menganalisis performa & memprediksi kelemahan belajar sebelum menjadi masalah serius.</p>
          <button onClick={handleAnalyze} disabled={analyzing} className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 mx-auto">
            {analyzing ? <><Loader2 className="h-4 w-4 animate-spin" /> Menganalisis...</> : "Mulai Prediksi"}
          </button>
        </div>
        {result && <div className="glass-card p-6"><PremiumRenderer content={result} copyable /></div>}
      </div>
    </AppLayout>
  );
}
