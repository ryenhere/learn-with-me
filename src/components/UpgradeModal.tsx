import { Crown, Infinity, X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatRupiah } from "../utils/tax";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  featureName?: string;
  usagePercent?: number;
}

const benefits = [
  { icon: Infinity, text: "Unlimited AI Chat", color: "text-accent-500" },
  { icon: Infinity, text: "Unlimited Quiz & Flashcard", color: "text-orange-500" },
  { icon: Infinity, text: "Unlimited Upload Dokumen", color: "text-rose-500" },
  { icon: Infinity, text: "AI Model Premium", color: "text-violet-500" },
];

export default function UpgradeModal({ open, onClose, featureName, usagePercent }: UpgradeModalProps) {
  const navigate = useNavigate();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in">
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors">
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-br from-brand-600 via-brand-700 to-accent-700 p-8 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <Crown className="h-10 w-10 mx-auto mb-3 text-amber-300" />
          <h2 className="text-xl font-bold mb-1">Upgrade ke Pro</h2>
          <p className="text-sm text-brand-100">
            {featureName
              ? `Limit "${featureName}" kamu sudah habis!`
              : "Kamu sudah mencapai limit bulanan."}
          </p>
          {usagePercent !== undefined && (
            <div className="mt-3 bg-white/15 rounded-full h-2 overflow-hidden">
              <div className="h-full bg-amber-400 rounded-full" style={{ width: `${usagePercent}%` }} />
            </div>
          )}
        </div>

        {/* Benefits */}
        <div className="p-6 space-y-4">
          <p className="text-sm font-semibold text-slate-800">Pro Plan Benefits:</p>
          <div className="grid grid-cols-2 gap-3">
            {benefits.map((b, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <b.icon className={`h-4 w-4 ${b.color}`} />
                <span className="text-slate-700">{b.text}</span>
              </div>
            ))}
          </div>

          <div className="bg-brand-50 rounded-2xl p-4 text-center">
            <p className="text-xs text-slate-500 mb-1">Mulai dari</p>
            <p className="text-2xl font-extrabold text-brand-700">{formatRupiah(99000)}</p>
            <p className="text-xs text-slate-400">/bulan</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border-2 border-brand-100 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Nanti Saja
            </button>
            <button
              onClick={() => { onClose(); navigate("/pricing"); }}
              className="flex-1 gradient-btn py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5"
            >
              <Crown className="h-4 w-4" />
              Upgrade Pro
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
