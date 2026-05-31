import { useState } from "react";
import AppLayout from "../components/AppLayout";
import { useSubscription } from "../context/SubscriptionContext";
import { useUsage } from "../context/UsageContext";
import { smartChat } from "../services/ai-optimizer";
import UpgradeModal from "../components/UpgradeModal";
import { Loader2, Database, AlertCircle, Crown, History } from "lucide-react";
import PremiumRenderer from "../components/PremiumRenderer";

export default function MemoryTeacher() {
  const { canAccess } = useSubscription();
  const { useFeature, canUse: canUseFeature } = useUsage();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);

  const handleAnalyze = async () => {
    if (!canAccess("master")) { setShowUpgrade(true); return; }
    if (!canUseFeature("chat")) { setShowUpgrade(true); return; }
    setAnalyzing(true); setError(""); setResult("");
    try {
      const raw = await smartChat([{ role: "user", content: `AI Memory Teacher™ — buat laporan memori belajar user. Format markdown:\n## 📚 Topik yang Sering Dipelajari\n[3 topik utama]\n## 🔁 Kesalahan Berulang\n[3 pola kesalahan yang terdeteksi]\n## 🧠 Gaya Belajar Dominan\n[Gaya belajar yang paling efektif]\n## 📅 Rekomendasi Review\n[3 topik yang perlu direview ulang]\n## 💡 Insight Memori\n[Insight tentang pola retensi belajar]. Bahasa Indonesia.` }], { temperature: 0.7, maxTokens: 1500, category: "tutor", skipCache: true });
      setResult(raw); useFeature("chat");
    } catch (err: any) { setError(err.message || "Gagal."); }
    finally { setAnalyzing(false); }
  };

  return (
    <AppLayout>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="AI Memory Teacher™" />
      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-slate-900">AI Memory Teacher™</h1><p className="text-sm text-slate-500 mt-1">AI mengingat kesalahan & preferensi belajar untuk personalisasi jangka panjang</p></div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-700"><Crown className="h-3.5 w-3.5" /> Master</div>
        </div>
        {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700"><AlertCircle className="h-4 w-4" />{error}</div>}
        <div className="glass-card p-8 text-center">
          <div className="h-16 w-16 rounded-2xl bg-violet-100 flex items-center justify-center mx-auto mb-4"><Database className="h-8 w-8 text-violet-600" /></div>
          <h2 className="text-lg font-bold text-slate-800 mb-2">Analisis Memori Belajar</h2>
          <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">AI merekam & menganalisis pola belajar jangka panjang untuk personalisasi yang lebih cerdas.</p>
          <button onClick={handleAnalyze} disabled={analyzing} className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 mx-auto">
            {analyzing ? <><Loader2 className="h-4 w-4 animate-spin" /> Menganalisis...</> : <><History className="h-4 w-4" /> Lihat Memori Belajar</>}
          </button>
        </div>
        {result && <div className="glass-card p-6"><PremiumRenderer content={result} copyable /></div>}
      </div>
    </AppLayout>
  );
}
