import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { useUsage, FeatureType } from "../context/UsageContext";
import { useSubscription } from "../context/SubscriptionContext";
import { getTimeGreeting, getMotivationLine } from "../services/premium-experience";
import { useAuth } from "../context/AuthContext";
import { getTierLabel } from "../utils/tax";
import { generateVerificationReport } from "../services/feature-integrity";
import { useEffect } from "react";
import UpgradeModal from "../components/UpgradeModal";
import PremiumFeatures from "../components/PremiumFeatures";
import { formatRupiah } from "../utils/tax";
import {
  MessageCircle, FileText, Brain, Layers, Upload, Calendar, Clock, Sparkles,
  TrendingUp, Target, Flame, ArrowRight, Crown, Zap, Trophy, Star, Bell,
  BadgeCheck, Infinity,
} from "lucide-react";

const quickActions = [
  {
    label: "AI Tutor",
    desc: "Tanya materi apapun",
    path: "/ai-tutor",
    icon: MessageCircle,
    color: "bg-accent-50 text-accent-600",
    gradient: "from-accent-500 to-accent-600",
  },
  {
    label: "Summarizer",
    desc: "Rangkum materi panjang",
    path: "/summarizer",
    icon: FileText,
    color: "bg-emerald-50 text-emerald-600",
    gradient: "from-emerald-500 to-emerald-600",
  },
  {
    label: "Quiz",
    desc: "Latihan soal otomatis",
    path: "/quiz",
    icon: Brain,
    color: "bg-orange-50 text-orange-600",
    gradient: "from-orange-500 to-orange-600",
  },
  {
    label: "Flashcards",
    desc: "Hafal lebih cepat",
    path: "/flashcards",
    icon: Layers,
    color: "bg-violet-50 text-violet-600",
    gradient: "from-violet-500 to-violet-600",
  },
  {
    label: "Documents",
    desc: "Upload & chat dokumen",
    path: "/documents",
    icon: Upload,
    color: "bg-rose-50 text-rose-600",
    gradient: "from-rose-500 to-rose-600",
  },
  {
    label: "Planner",
    desc: "Jadwal belajar AI",
    path: "/planner",
    icon: Calendar,
    color: "bg-cyan-50 text-cyan-600",
    gradient: "from-cyan-500 to-cyan-600",
  },
];

const recentActivity = [
  {
    title: "Quiz: Trigonometri Dasar",
    subtitle: "Score: 85/100 • Selesai",
    time: "10 menit lalu",
    icon: Brain,
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  {
    title: "AI Chat: Hukum Newton",
    subtitle: "3 pertanyaan dijawab",
    time: "1 jam lalu",
    icon: MessageCircle,
    color: "text-accent-500",
    bg: "bg-accent-50",
  },
  {
    title: "Flashcards: Biologi Sel",
    subtitle: "15 kartu direview",
    time: "3 jam lalu",
    icon: Layers,
    color: "text-violet-500",
    bg: "bg-violet-50",
  },
  {
    title: "Summary: Sejarah Indonesia",
    subtitle: "Rangkuman Exam Notes",
    time: "Kemarin",
    icon: FileText,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
];

const recommendedTopics = [
  { subject: "Matematika", topic: "Aljabar Linear", difficulty: "Menengah" },
  { subject: "Fisika", topic: "Listrik Dinamis", difficulty: "Sulit" },
  { subject: "Biologi", topic: "Sistem Saraf", difficulty: "Menengah" },
  { subject: "Kimia", topic: "Reaksi Redoks", difficulty: "Sulit" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { getRemaining, getUsagePercent, isNearLimit } = useUsage();
  const { isPro, subscription, tier, canAccess } = useSubscription();
  const { user } = useAuth();
  const greeting = getTimeGreeting();
  const motivation = getMotivationLine();
  const tierLabel = getTierLabel(tier);

  // ── Feature Integrity Audit (runs on dashboard mount) ──
  useEffect(() => {
    import("../services/feature-integrity").then((m) => {
      m.auditFeatures(tier, subscription?.planId);
    });
  }, [tier, subscription?.planId]);

  const report = generateVerificationReport(tier, subscription?.planId);

  // AI insights engine — personalized per tier
  const insights = [];
  if (tier === "master") insights.push("🧠 AI telah mempelajari pola belajarmu minggu ini. Fokus utama: Fisika & Kimia.");
  else if (tier === "pro") insights.push("📊 Performa quiz kamu naik 12% minggu ini. Pertahankan!");
  else insights.push("💡 Upgrade ke Pro untuk membuka personalized AI insights.");

  if (canAccess("pro")) insights.push("🎯 Rekomendasi: Latihan soal Trigonometri untuk memperkuat dasar.");
  if (canAccess("master")) insights.push("🔮 Weakness Prediction™: Kamu mungkin akan kesulitan di Integral Parsial.");
  const [showUpgrade, setShowUpgrade] = useState(false);

  const usageFeatures: { key: FeatureType; label: string; icon: any; color: string; bg: string }[] = [
    { key: "chat", label: "AI Chat", icon: MessageCircle, color: "text-accent-500", bg: "bg-accent-50" },
    { key: "quiz", label: "Quiz", icon: Brain, color: "text-orange-500", bg: "bg-orange-50" },
    { key: "summary", label: "Summary", icon: FileText, color: "text-emerald-500", bg: "bg-emerald-50" },
    { key: "flashcard", label: "Flashcard", icon: Layers, color: "text-violet-500", bg: "bg-violet-50" },
    { key: "upload", label: "Upload", icon: Upload, color: "text-rose-500", bg: "bg-rose-50" },
  ];

  return (
    <AppLayout>
      <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} />

      <div className="max-w-6xl mx-auto space-y-8 animate-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400 mb-1">{greeting}, {user?.fullName?.split(" ")[0] || "Pelajar"}</p>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              Dashboard{" "}
              <span className="gradient-text">Belajar</span>
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {motivation}
            </p>
          </div>
          <button
            onClick={() => navigate("/ai-tutor")}
            className="gradient-btn px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 self-start pulse-glow"
          >
            <Sparkles className="h-4 w-4" />
            Tanya AI Tutor
          </button>
        </div>

        {/* ── Pro Banner (for free users) ── */}
        {!isPro && (
          <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl p-5 border border-amber-200/60 flex flex-col sm:flex-row items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
              <Crown className="h-6 w-6 text-amber-600" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-bold text-slate-900">Upgrade ke Pro</h3>
              <p className="text-sm text-slate-600">Unlimited AI access mulai {formatRupiah(99000)}/bulan</p>
            </div>
            <button onClick={() => navigate("/pricing")} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap">
              <Crown className="h-4 w-4" /> Upgrade Pro
            </button>
          </div>
        )}

        {/* ── Usage Remaining (Free users only) ── */}
        {!isPro && (
          <div className="glass-card p-5">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand-500" /> Sisa Kuota Bulanan
            </h3>
            <div className="grid grid-cols-5 gap-3">
              {usageFeatures.map((uf) => {
                const pct = getUsagePercent(uf.key);
                const remaining = getRemaining(uf.key);
                const low = isNearLimit(uf.key) || remaining <= 2;
                return (
                  <div key={uf.key} className="text-center">
                    <div className={`h-10 w-10 rounded-xl ${uf.bg} flex items-center justify-center mx-auto mb-2`}>
                      <uf.icon className={`h-5 w-5 ${uf.color}`} />
                    </div>
                    <div className={`text-lg font-bold ${low ? "text-red-600" : "text-slate-800"}`}>{remaining > 999 ? "∞" : remaining}</div>
                    <div className="text-[10px] text-slate-400">{uf.label}</div>
                    <div className="mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden mx-auto max-w-[60px]">
                      <div className={`h-full rounded-full transition-all ${pct >= 90 ? "bg-red-500" : pct >= 60 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Pro Status Banner ── */}
        {isPro && subscription && (
          <div className="bg-gradient-to-r from-emerald-50 to-brand-50 rounded-2xl p-5 border border-emerald-200/60 flex flex-col sm:flex-row items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <BadgeCheck className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                {tierLabel} Active {tier === "master" ? "👑" : <Crown className="h-4 w-4 text-amber-500" />}
              </h3>
              <p className="text-sm text-slate-600">
                {subscription.planName} • Sisa {Math.ceil((new Date(subscription.expiresAt).getTime() - Date.now()) / 86400000)} hari
              </p>
            </div>
            <div className="flex gap-2 text-xs text-slate-500">
              {usageFeatures.map((uf) => (
                <div key={uf.key} className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/60">
                  <Infinity className="h-3 w-3 text-emerald-500" /> {uf.label}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── AI Cognitive Mirror™ Insights ── */}
        <div className={`rounded-2xl p-5 border ${tier === "master" ? "bg-gradient-to-r from-amber-50 to-rose-50 border-amber-200/60" : tier === "pro" ? "bg-gradient-to-r from-brand-50 to-accent-50 border-brand-200/60" : "bg-slate-50 border-slate-200/60"}`}>
          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Sparkles className={`h-4 w-4 ${tier === "master" ? "text-amber-500" : "text-brand-500"}`} />
            {tier === "master" ? "Cognitive Mirror™" : tier === "pro" ? "AI Insights" : "learningwithme.ai Tips"}
          </h3>
          <div className="space-y-2">
            {insights.map((insight, i) => (
              <p key={i} className="text-sm text-slate-600 flex items-start gap-2">{insight}</p>
            ))}
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400 mt-3 pt-3 border-t border-slate-200/60">
            <span>{report.accessibleFeatures}/{report.totalFeatures} fitur aktif</span>
            <span>•</span>
            <span className={report.subscriptionValid ? "text-emerald-500" : "text-red-400"}>
              {report.subscriptionValid ? "✅" : "❌"} Subscription
            </span>
            <span>•</span>
            <span>AI: {report.aiBehavior.responseStyle}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              icon: Flame,
              value: "7 hari",
              label: "Streak Belajar",
              color: "text-orange-500",
              bg: "bg-orange-50",
            },
            {
              icon: Target,
              value: "85%",
              label: "Mastery Score",
              color: "text-brand-500",
              bg: "bg-brand-50",
            },
            {
              icon: Brain,
              value: "42",
              label: "Quiz Selesai",
              color: "text-accent-500",
              bg: "bg-accent-50",
            },
            {
              icon: Clock,
              value: "18.5 jam",
              label: "Total Belajar",
              color: "text-emerald-500",
              bg: "bg-emerald-50",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glass-card p-4 flex items-center gap-4"
            >
              <div
                className={`h-10 w-10 rounded-xl ${stat.bg} flex items-center justify-center`}
              >
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-500">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {quickActions.map((action, i) => (
              <motion.button
                key={action.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(action.path)}
                className="glass-card p-5 card-hover text-left flex items-center gap-4"
              >
                <div
                  className={`h-11 w-11 rounded-xl ${action.color} flex items-center justify-center`}
                >
                  <action.icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">
                    {action.label}
                  </div>
                  <div className="text-xs text-slate-500">{action.desc}</div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Two columns: Activity + Recommendations */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-slate-900">
                Aktivitas Terbaru
              </h3>
              <button
                onClick={() => navigate("/analytics")}
                className="text-xs text-brand-600 font-medium hover:underline flex items-center gap-1"
              >
                Lihat semua <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-3">
              {recentActivity.map((act, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div
                    className={`h-9 w-9 rounded-lg ${act.bg} flex items-center justify-center flex-shrink-0`}
                  >
                    <act.icon className={`h-4 w-4 ${act.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 truncate">
                      {act.title}
                    </div>
                    <div className="text-xs text-slate-500">{act.subtitle}</div>
                  </div>
                  <span className="text-xs text-slate-400 flex-shrink-0">
                    {act.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Topics */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-slate-900">
                Topik Rekomendasi
              </h3>
              <button
                onClick={() => navigate("/ai-tutor")}
                className="text-xs text-brand-600 font-medium hover:underline flex items-center gap-1"
              >
                Jelajahi <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-3">
              {recommendedTopics.map((rec, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => navigate("/ai-tutor")}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-brand-50 to-accent-50 flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-brand-500" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-800">
                        {rec.topic}
                      </div>
                      <div className="text-xs text-slate-500">
                        {rec.subject}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      rec.difficulty === "Sulit"
                        ? "bg-red-50 text-red-600"
                        : rec.difficulty === "Menengah"
                        ? "bg-amber-50 text-amber-600"
                        : "bg-emerald-50 text-emerald-600"
                    }`}
                  >
                    {rec.difficulty}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Study Streak Banner */}
        <div className="bg-gradient-to-r from-brand-50 to-accent-50 rounded-2xl p-6 border border-brand-100/30 flex flex-col sm:flex-row items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
            <Flame className="h-7 w-7 text-white" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h3 className="font-bold text-slate-900">
              🔥 7 Hari Streak Belajar!
            </h3>
            <p className="text-sm text-slate-600">
              Pertahankan streak-mu! Belajar 3 hari lagi untuk unlock badge
              spesial.
            </p>
          </div>
          <button
            onClick={() => navigate("/planner")}
            className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-1.5"
          >
            <TrendingUp className="h-4 w-4" />
            Lanjutkan Belajar
          </button>
        </div>

        {/* ── Universal Feature Visibility ── */}
        <PremiumFeatures />

        {/* ── Gamification ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Zap, value: "2,450 XP", label: "Total XP", color: "text-amber-500", bg: "bg-amber-50" },
            { icon: Trophy, value: "Silver", label: "Rank", color: "text-slate-400", bg: "bg-slate-100" },
            { icon: Star, value: "8 Badges", label: "Achievements", color: "text-violet-500", bg: "bg-violet-50" },
            { icon: Target, value: "Level 12", label: "Level", color: "text-brand-500", bg: "bg-brand-50" },
          ].map((item) => (
            <div key={item.label} className="glass-card p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900">{item.value}</div>
                <div className="text-xs text-slate-500">{item.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
