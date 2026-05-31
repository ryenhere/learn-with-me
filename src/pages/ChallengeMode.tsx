import { useState } from "react";
import AppLayout from "../components/AppLayout";
import { useSubscription } from "../context/SubscriptionContext";
import { useUsage } from "../context/UsageContext";
import { smartChat } from "../services/ai-optimizer";
import UpgradeModal from "../components/UpgradeModal";
import { Loader2, AlertCircle, Crown, Zap } from "lucide-react";
import PremiumRenderer from "../components/PremiumRenderer";

export default function ChallengeMode() {
  const { canAccess } = useSubscription();
  const { useFeature, canUse: canUseFeature } = useUsage();
  const [topic, setTopic] = useState("Matematika");
  const [challenge, setChallenge] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showUpgrade, setShowUpgrade] = useState(false);

  const handleChallenge = async () => {
    if (!canAccess("pro")) { setShowUpgrade(true); return; }
    if (!canUseFeature("quiz")) { setShowUpgrade(true); return; }
    setLoading(true); setError(""); setChallenge("");
    try {
      const prompt = `AI Challenge Mode™ — buat soal TANTANGAN sulit tentang "${topic}". Format markdown:\n## ⚔️ Challenge Mode: ${topic}\n\n### Soal Tantangan\n[1 soal SULIT yang membutuhkan pemikiran mendalam]\n\n### 🧩 Petunjuk\n[Petunjuk tanpa memberikan jawaban langsung]\n\n### 🎯 Jawaban & Pembahasan\n[Jawaban + pembahasan detail]. Bahasa Indonesia.`;
      const raw = await smartChat([{ role: "user", content: prompt }], { temperature: 0.9, maxTokens: 1500, category: "quiz", skipCache: true });
      setChallenge(raw); useFeature("quiz");
    } catch (err: any) { setError(err.message || "Gagal."); }
    finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="AI Challenge Mode™" />
      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-slate-900">AI Challenge Mode™</h1><p className="text-sm text-slate-500 mt-1">AI tingkatkan kesulitan & simulasi tekanan ujian nyata</p></div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-700"><Crown className="h-3.5 w-3.5" /> Pro</div>
        </div>
        {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700"><AlertCircle className="h-4 w-4" />{error}</div>}
        <div className="glass-card p-6 space-y-4">
          <div><label className="text-xs font-medium text-slate-600 mb-1.5 block">Topik Tantangan</label><input value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" /></div>
          <button onClick={handleChallenge} disabled={loading} className="w-full gradient-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Membuat Tantangan...</> : <><Zap className="h-4 w-4" /> Mulai Challenge</>}
          </button>
        </div>
        {challenge && <div className="glass-card p-6"><PremiumRenderer content={challenge} copyable /></div>}
      </div>
    </AppLayout>
  );
}
