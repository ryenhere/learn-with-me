import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSubscription } from "../context/SubscriptionContext";
import { ALL_FEATURES, FeatureCard, getTierLabel } from "../utils/tax";
import UpgradeModal from "./UpgradeModal";
import {
  Sparkles, MessageCircle, FileText, Brain, Layers, Upload, Calendar,
  BarChart3, LogOut, Home, Crown, Settings, BadgeCheck, Route, Lightbulb,
  Target, Trophy, Zap, Database, Eye, ClipboardCheck, Lock, ChevronRight,
} from "lucide-react";

const iconMap: Record<string, any> = {
  "message-circle": MessageCircle, "file-text": FileText, brain: Brain,
  layers: Layers, upload: Upload, calendar: Calendar, "bar-chart": BarChart3,
  route: Route, lightbulb: Lightbulb, target: Target, trophy: Trophy,
  zap: Zap, database: Database, eye: Eye, "clipboard-check": ClipboardCheck,
  sparkles: Sparkles, home: Home,
};

const colorMap: Record<string, string> = {
  "message-circle": "text-accent-500", "file-text": "text-emerald-500",
  brain: "text-orange-500", layers: "text-violet-500", upload: "text-rose-500",
  calendar: "text-cyan-500", "bar-chart": "text-amber-500",
  route: "text-amber-500", lightbulb: "text-orange-500",
  target: "text-rose-500", trophy: "text-amber-500",
  zap: "text-amber-500", database: "text-violet-500",
  eye: "text-cyan-500", "clipboard-check": "text-emerald-500",
  sparkles: "text-brand-500", home: "text-brand-500",
};

const routeMap: Record<string, string> = {
  "ai-chat": "/ai-tutor", "ai-summary": "/summarizer",
  quiz: "/quiz", flashcards: "/flashcards", documents: "/documents",
  planner: "/planner", analytics: "/analytics",
  homework: "/homework-solver", roadmap: "/study-roadmap",
  adaptive: "/adaptive-explanation", weakness: "/weakness-prediction",
  challenge: "/challenge-mode", cognitive: "/cognitive-mirror",
  focus: "/focus-detection", memory: "/memory-teacher", exam: "/exam-simulator",
};

export default function Sidebar() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { isPro, subscription, tier, canAccess } = useSubscription();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState("");

  const handleLockedClick = (feat: FeatureCard) => {
    setUpgradeFeature(feat.title);
    setShowUpgrade(true);
  };

  const getFeatureRoute = (feat: FeatureCard): string => {
    if (canAccess(feat.requiredTier)) return routeMap[feat.id] || "/dashboard";
    return "#";
  };

  return (
    <>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} featureName={upgradeFeature} />
      <aside className="hidden lg:flex flex-col w-64 bg-white/95 backdrop-blur-xl border-r border-brand-100/50 h-screen sticky top-0 z-30">
        <div className="p-5">
          <button onClick={() => navigate("/")} className="flex items-center gap-2.5 group mb-6">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-md shadow-brand-200 group-hover:shadow-lg transition-shadow">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-900">learningwith<span className="text-brand-600">me.ai</span></span>
          </button>

          <nav className="space-y-0.5">
            {ALL_FEATURES.map((feat) => {
              const unlocked = canAccess(feat.requiredTier);
              const Icon = iconMap[feat.icon] || Brain;
              const color = colorMap[feat.icon] || "text-slate-400";
              const route = getFeatureRoute(feat);

              const content = (
                <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  unlocked ? "text-slate-600 hover:bg-slate-50 hover:text-slate-800" : "text-slate-400 hover:bg-amber-50/50 hover:text-amber-700 cursor-pointer"
                }`}>
                  <Icon className={`h-5 w-5 flex-shrink-0 ${unlocked ? color : "text-slate-300"}`} />
                  <span className="flex-1 truncate">{feat.title}</span>
                  {!unlocked && <span className="flex items-center gap-1 flex-shrink-0"><Lock className="h-3 w-3 text-amber-400" /><span className="text-[10px] text-amber-500 font-semibold">{getTierLabel(feat.requiredTier)}</span></span>}
                </div>
              );

              if (unlocked && route !== "#") {
                return <NavLink key={feat.id} to={route} className={({ isActive }) => `block ${isActive ? "bg-brand-50 text-brand-700 shadow-sm rounded-xl" : ""}`}>{content}</NavLink>;
              }
              return <button key={feat.id} onClick={() => handleLockedClick(feat)} className="block w-full text-left">{content}</button>;
            })}
          </nav>
        </div>

        <div className="mt-auto p-5 border-t border-brand-100/50 space-y-3">
          {isPro ? (
            <div className={`rounded-2xl p-4 border ${
              tier === "master" ? "bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200/50" : tier === "pro" ? "bg-gradient-to-br from-brand-50 to-accent-50 border-brand-200/50" : "bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200/50"
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <BadgeCheck className={`h-4 w-4 ${tier === "master" ? "text-amber-600" : "text-brand-600"}`} />
                <span className={`text-xs font-semibold ${tier === "master" ? "text-amber-800" : "text-brand-800"}`}>{tier === "master" ? "Master Elite" : tier === "pro" ? "Pro Active" : "Regular"}</span>
              </div>
              <p className="text-xs text-slate-500 mb-1">{subscription?.planName}</p>
              <button onClick={() => navigate("/settings")} className="text-xs font-semibold hover:underline flex items-center gap-1 text-brand-600">Kelola <ChevronRight className="h-3 w-3" /></button>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-brand-50 to-accent-50 rounded-2xl p-4 border border-brand-100/30">
              <div className="flex items-center gap-2 mb-2"><Crown className="h-4 w-4 text-amber-500" /><span className="text-xs font-semibold text-brand-800">Free Plan</span></div>
              <p className="text-xs text-slate-500 mb-3">Upgrade untuk buka semua fitur</p>
              <button onClick={() => navigate("/pricing")} className="w-full gradient-btn px-3 py-2 rounded-lg text-xs font-semibold">Upgrade</button>
            </div>
          )}
          <button onClick={() => navigate("/settings")} className="flex items-center gap-2 px-3 py-2 w-full text-sm text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"><Settings className="h-4 w-4" /> Pengaturan</button>
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">{user?.fullName?.charAt(0)?.toUpperCase() || "U"}</div>
            <div className="min-w-0"><p className="text-xs font-medium text-slate-700 truncate flex items-center gap-1">{user?.fullName || "User"}{isPro && <Crown className="h-3 w-3 text-amber-500" />}</p><p className="text-xs text-slate-400 truncate">{user?.email}</p></div>
          </div>
          <button onClick={() => { logout(); navigate("/"); }} className="flex items-center gap-2 px-3 py-2 w-full text-sm text-slate-500 hover:text-red-500 transition-colors"><LogOut className="h-4 w-4" /> Sign Out</button>
        </div>
      </aside>
    </>
  );
}
