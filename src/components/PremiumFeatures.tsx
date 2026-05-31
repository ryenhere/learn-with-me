// ── Universal Feature Visibility — all features visible to all tiers ──
import { useNavigate } from "react-router-dom";
import { useSubscription } from "../context/SubscriptionContext";
import { ALL_FEATURES, getTierLabel } from "../utils/tax";
import {
  Lock, Crown, Zap, ArrowRight,
  MessageCircle, FileText, Brain, Layers, Lightbulb, Route,
  Target, Trophy, Sparkles, Database, Eye, ClipboardCheck,
} from "lucide-react";

const iconMap: Record<string, any> = {
  "message-circle": MessageCircle, "file-text": FileText, brain: Brain,
  layers: Layers, lightbulb: Lightbulb, route: Route,
  zap: Zap, target: Target, trophy: Trophy, sparkles: Sparkles,
  database: Database, eye: Eye, "clipboard-check": ClipboardCheck,
};

export default function PremiumFeatures() {
  const navigate = useNavigate();
  const { tier, canAccess } = useSubscription();

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-brand-500" />
          Semua Fitur learningwithme.ai
        </h2>
        {tier !== "master" && (
          <button onClick={() => navigate("/pricing")} className="text-xs text-brand-600 font-semibold hover:underline flex items-center gap-1">
            Lihat Plans <ArrowRight className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {ALL_FEATURES.map((feat) => {
          const unlocked = canAccess(feat.requiredTier);
          const Icon = iconMap[feat.icon] || Zap;
          const tierName = getTierLabel(feat.requiredTier);

          return (
            <div
              key={feat.id}
              onClick={() => !unlocked && navigate("/pricing")}
              className={`relative rounded-xl p-4 border transition-all ${
                unlocked
                  ? "bg-white border-brand-100/50 card-hover cursor-default"
                  : "bg-slate-50/80 border-slate-200 cursor-pointer hover:border-amber-300 hover:bg-amber-50/30 group"
              }`}
            >
              {/* Lock overlay for locked features */}
              {!unlocked && (
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200/80 text-[10px] font-bold text-slate-500 group-hover:bg-amber-100 group-hover:text-amber-700 transition-colors">
                  <Lock className="h-3 w-3" />
                  {tierName}
                </div>
              )}

              <div className={`h-9 w-9 rounded-lg flex items-center justify-center mb-3 ${
                unlocked
                  ? feat.requiredTier === "master" ? "bg-amber-50" : feat.requiredTier === "pro" ? "bg-brand-50" : feat.requiredTier === "regular" ? "bg-slate-100" : "bg-slate-100"
                  : "bg-slate-200/60 group-hover:bg-amber-50 transition-colors"
              }`}>
                <Icon className={`h-4 w-4 ${
                  unlocked
                    ? feat.requiredTier === "master" ? "text-amber-500" : feat.requiredTier === "pro" ? "text-brand-500" : "text-slate-500"
                    : "text-slate-400 group-hover:text-amber-500 transition-colors"
                }`} />
              </div>

              <h4 className={`text-sm font-semibold mb-1 ${unlocked ? "text-slate-800" : "text-slate-500 group-hover:text-slate-700"}`}>
                {feat.title}
                {feat.premium && <span className="ml-1 text-[10px] text-amber-500">PREMIUM</span>}
              </h4>
              <p className={`text-xs leading-relaxed ${unlocked ? "text-slate-500" : "text-slate-400 group-hover:text-slate-500"}`}>
                {feat.description}
              </p>

              {!unlocked && (
                <div className="mt-2 flex items-center gap-1 text-[10px] text-amber-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  <Crown className="h-3 w-3" /> Unlock in {tierName}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
