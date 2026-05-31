import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSubscription } from "../context/SubscriptionContext";
import { PLANS, FREE_PLAN, calculateTax, formatRupiah, getTierLabel } from "../utils/tax";
import Navbar from "../components/Navbar";
import { Sparkles, CheckCircle2, Crown, BadgeCheck, Shield, ArrowRight, Zap, Star } from "lucide-react";

export default function Pricing() {
  const navigate = useNavigate();
  const { isPro, tier } = useSubscription();
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");

  const visiblePlans = PLANS.filter((p) => p.interval === interval);

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <section className="pt-28 pb-20 md:pt-36 md:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100/60 border border-brand-200/50 text-sm font-medium text-brand-700 mb-6">
              <Crown className="h-4 w-4" /> Subscription Plans
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900">
              Pilih <span className="gradient-text">Plan</span> Kamu
            </h1>
            <p className="mt-4 text-lg text-slate-500 max-w-xl mx-auto">
              Dari Regular hingga Master — setiap tier membuka level AI yang lebih cerdas.
            </p>

            {tier !== "free" && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-700">
                <BadgeCheck className="h-4 w-4" />
                Kamu di tier {getTierLabel(tier)} • <button onClick={() => navigate("/settings")} className="underline">Kelola →</button>
              </div>
            )}
          </div>

          {/* Interval toggle */}
          <div className="flex justify-center mb-10">
            <div className="inline-flex bg-slate-100 rounded-2xl p-1.5">
              {(["monthly", "yearly"] as const).map((i) => (
                <button key={i} onClick={() => setInterval(i)} className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${interval === i ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                  {i === "monthly" ? "Bulanan" : "Tahunan"}
                  {i === "yearly" && <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Hemat ~17%</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Free plan row */}
          <div className="max-w-md mx-auto mb-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 mb-2"><Shield className="h-5 w-5 text-slate-400" /><h3 className="text-lg font-bold text-slate-800">Free</h3></div>
              <p className="text-sm text-slate-500 mb-4">Untuk memulai belajar dengan AI</p>
              <div className="mb-4"><span className="text-3xl font-extrabold text-slate-900">Rp0</span><span className="text-slate-500 ml-1">/bulan</span></div>
              <button onClick={() => navigate("/register")} className="w-full py-2.5 rounded-xl border-2 border-brand-200 text-sm font-semibold text-brand-700 hover:bg-brand-50 transition-colors mb-4">Mulai Gratis</button>
              <ul className="space-y-2">
                {FREE_PLAN.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-slate-600"><CheckCircle2 className="h-3.5 w-3.5 text-slate-300 flex-shrink-0" />{f}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Paid tiers */}
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {visiblePlans.map((plan) => {
              const tax = calculateTax(plan);
              const isCurrentTier = tier === plan.tier && isPro;
              return (
                <div key={plan.id} className={`relative rounded-2xl p-7 transition-all ${plan.tier === "master" ? "border-2 border-amber-300 bg-gradient-to-b from-amber-50/30 to-white shadow-xl shadow-amber-100" : plan.tier === "pro" ? "border-2 border-brand-300 bg-gradient-to-b from-brand-50/30 to-white shadow-xl shadow-brand-100" : "border border-slate-200 bg-white shadow-sm"}`}>
                  {plan.tier === "pro" && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1.5 bg-gradient-to-r from-brand-500 to-brand-700 text-white text-xs font-bold rounded-full shadow-lg shadow-brand-200 flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5 fill-current" /> POPULER
                    </div>
                  )}
                  {plan.tier === "master" && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white text-xs font-bold rounded-full shadow-lg shadow-amber-200 flex items-center gap-1.5">
                      <Crown className="h-3.5 w-3.5" /> ELITE
                    </div>
                  )}

                  <div className="flex items-center gap-2 mb-2 mt-1">
                    {plan.tier === "master" ? <Crown className="h-5 w-5 text-amber-500" /> : plan.tier === "pro" ? <Star className="h-5 w-5 text-brand-500" /> : <Shield className="h-5 w-5 text-slate-500" />}
                    <h3 className="text-lg font-bold text-slate-800">{getTierLabel(plan.tier)}</h3>
                    {plan.discountLabel && <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">{plan.discountLabel}</span>}
                  </div>
                  <p className="text-xs text-slate-500 mb-5">{plan.tier === "master" ? "Elite AI education system" : plan.tier === "pro" ? "Untuk pelajar serius" : "Entry-level premium"}</p>

                  <div className="mb-1">
                    <span className="text-3xl font-extrabold text-slate-900">{formatRupiah(plan.basePrice)}</span>
                    <span className="text-slate-500 ml-1 text-sm">/{interval === "monthly" ? "bln" : "thn"}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-5">+PPN 11% • Total: <strong>{formatRupiah(tax.total)}</strong></p>

                  {isCurrentTier ? (
                    <button onClick={() => navigate("/settings")} className="w-full py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-700 mb-5">Plan Aktif ✅</button>
                  ) : (
                    <button onClick={() => navigate(`/checkout?plan=${plan.id}`)} className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 mb-5 transition-all ${plan.tier === "master" ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md hover:shadow-lg" : plan.tier === "pro" ? "gradient-btn" : "border-2 border-brand-200 text-brand-700 hover:bg-brand-50"}`}>
                      {plan.tier === "master" && <Crown className="h-4 w-4" />}
                      Upgrade {getTierLabel(plan.tier)}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  <ul className="space-y-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-slate-600">
                        <CheckCircle2 className={`h-3.5 w-3.5 flex-shrink-0 ${plan.tier === "master" ? "text-amber-500" : plan.tier === "pro" ? "text-emerald-500" : "text-brand-400"}`} />
                        {f}
                        {f.includes("™") && <Zap className="h-3 w-3 text-amber-400" />}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Comparison table */}
          <div className="mt-16 max-w-4xl mx-auto">
            <h3 className="text-xl font-bold text-slate-900 text-center mb-8">Perbandingan Fitur</h3>
            <div className="overflow-x-auto rounded-2xl border border-brand-100/50 bg-white">
              <table className="w-full text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-brand-100/50 bg-slate-50">
                    <th className="text-left p-4 font-semibold text-slate-700">Fitur</th>
                    <th className="text-center p-4 font-semibold text-slate-500">Free</th>
                    <th className="text-center p-4 font-semibold text-slate-600">Regular</th>
                    <th className="text-center p-4 font-semibold text-brand-700 bg-brand-50/30">Pro</th>
                    <th className="text-center p-4 font-semibold text-amber-700 bg-amber-50/30">Master</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["AI Chat", "15/bln", "Standard", "Advanced", "Elite Memory"],
                    ["Upload", "3/bln", "25/bln", "Unlimited", "Unlimited"],
                    ["Quiz Generator", "5/bln", "Standard", "Advanced", "Adaptive"],
                    ["Flashcard", "10/bln", "Standard", "Smart", "Adaptive"],
                    ["Homework Solver", "Limited", "Standard", "Advanced", "Elite"],
                    ["Study Roadmap", "—", "Basic", "Advanced", "Predictive"],
                    ["Adaptive Explanation™", "—", "Basic", "Advanced", "Dynamic"],
                    ["Weakness Prediction™", "—", "—", "✓", "Advanced"],
                    ["Challenge Mode", "—", "—", "✓", "Elite"],
                    ["Priority Speed", "—", "—", "✓", "Highest"],
                    ["AI Memory Teacher™", "—", "—", "Limited", "Full"],
                    ["Cognitive Mirror™", "—", "—", "Limited", "Full"],
                    ["Focus Detection™", "—", "—", "—", "✓"],
                    ["Exam Simulator", "—", "—", "Full", "Advanced"],
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-brand-100/30 hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 text-slate-700 font-medium">{row[0]}</td>
                      <td className="p-4 text-center text-slate-400 text-xs">{row[1]}</td>
                      <td className="p-4 text-center text-slate-600 text-xs">{row[2]}</td>
                      <td className="p-4 text-center text-brand-700 bg-brand-50/20 text-xs font-semibold">{row[3]}</td>
                      <td className="p-4 text-center text-amber-700 bg-amber-50/20 text-xs font-semibold">{row[4]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg">Belajar<span className="text-brand-400">AI</span></span>
          </div>
          <p className="text-sm text-slate-400">© 2026 learningwithme.ai. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
