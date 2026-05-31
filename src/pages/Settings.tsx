import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";
import { useSubscription } from "../context/SubscriptionContext";
import { formatRupiah, formatDate } from "../utils/tax";
import {
  Crown,
  BadgeCheck,
  Clock,
  Calendar,
  Receipt,
  Loader2,
  AlertCircle,
  XCircle,
  RotateCcw,
  Shield,
  Download,
  Mail,
  History,
} from "lucide-react";

export default function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    subscription,
    isPro,
    invoices,
    getRemainingDays,
    cancelSubscription,
    resumeSubscription,
  } = useSubscription();

  const [canceling, setCanceling] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [error, setError] = useState("");

  const handleCancel = async () => {
    if (!confirm("Yakin ingin membatalkan subscription? Kamu masih bisa akses Pro sampai masa berlaku habis.")) return;
    setCanceling(true);
    setError("");
    try {
      const result = await cancelSubscription();
      if (!result.ok) setError("Gagal membatalkan subscription.");
    } catch {
      setError("Terjadi kesalahan.");
    } finally {
      setCanceling(false);
    }
  };

  const handleResume = async () => {
    setResuming(true);
    setError("");
    try {
      const result = await resumeSubscription();
      if (!result.ok) setError("Gagal melanjutkan subscription.");
    } catch {
      setError("Terjadi kesalahan.");
    } finally {
      setResuming(false);
    }
  };

  const remainingDays = getRemainingDays();

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pengaturan</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola akun dan subscription kamu</p>
        </div>

        {/* ── Profile Card ── */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center text-white font-bold text-xl shadow-md">
              {user?.avatar || "U"}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{user?.fullName || "User"}</h2>
                {isPro && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-100 to-amber-50 border border-amber-200 text-[10px] font-bold text-amber-700">
                    <Crown className="h-3 w-3" /> PRO
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-500 flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{user?.email}</p>
            </div>
            <button
              onClick={async () => { await logout(); navigate("/"); }}
              className="px-4 py-2 rounded-xl border border-red-200 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        {/* ── Subscription Card ── */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <Crown className="h-5 w-5 text-amber-500" />
            <h2 className="font-semibold text-slate-900">Subscription</h2>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
              <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-600">✕</button>
            </div>
          )}

          {subscription && subscription.status === "active" ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-brand-50 border border-emerald-200/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <BadgeCheck className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-bold text-emerald-700">Pro Active</span>
                  </div>
                  <span className="text-xs text-emerald-600 font-medium bg-emerald-100 px-2.5 py-1 rounded-full">
                    {subscription.autoRenew ? "Auto-Renew ON" : "Auto-Renew OFF"}
                  </span>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 text-center">
                  <div className="bg-white rounded-xl p-3">
                    <div className="text-xs text-slate-500 mb-0.5">Plan</div>
                    <div className="text-sm font-bold text-slate-800">{subscription.planName}</div>
                  </div>
                  <div className="bg-white rounded-xl p-3">
                    <div className="text-xs text-slate-500 mb-0.5">Sisa Hari</div>
                    <div className="text-sm font-bold text-slate-800 flex items-center justify-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-brand-500" />{remainingDays} hari
                    </div>
                  </div>
                  <div className="bg-white rounded-xl p-3">
                    <div className="text-xs text-slate-500 mb-0.5">Berakhir</div>
                    <div className="text-sm font-bold text-slate-800 flex items-center justify-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-brand-500" />{formatDate(subscription.expiresAt)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  disabled={canceling}
                  className="flex-1 py-2.5 rounded-xl border-2 border-red-200 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {canceling ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                  Batalkan Subscription
                </button>
              </div>
            </div>
          ) : subscription && subscription.status === "canceled" ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <XCircle className="h-5 w-5 text-amber-600" />
                  <span className="text-sm font-bold text-amber-700">Subscription Dibatalkan</span>
                </div>
                <p className="text-xs text-amber-600 mb-1">Akses Pro masih aktif sampai {formatDate(subscription.expiresAt)} ({remainingDays} hari tersisa).</p>
                <p className="text-xs text-amber-500">Setelah masa berlaku habis, akun akan kembali ke Free Plan.</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleResume}
                  disabled={resuming}
                  className="flex-1 py-2.5 rounded-xl gradient-btn text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {resuming ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
                  Lanjutkan Subscription
                </button>
              </div>
            </div>
          ) : subscription && subscription.status === "expired" ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-center">
                <XCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">Subscription Telah Berakhir</p>
                <p className="text-xs text-slate-500 mt-1">Upgrade lagi untuk akses fitur Pro.</p>
              </div>
              <button onClick={() => navigate("/pricing")} className="w-full gradient-btn py-3 rounded-xl text-sm font-semibold">
                Upgrade ke Pro
              </button>
            </div>
          ) : (
            /* Free Plan */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <Shield className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">Free Plan</p>
                <p className="text-xs text-slate-500 mt-1">Upgrade ke Pro untuk akses fitur premium.</p>
              </div>
              <button onClick={() => navigate("/pricing")} className="w-full gradient-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
                <Crown className="h-4 w-4" /> Upgrade ke Pro
              </button>
            </div>
          )}
        </div>

        {/* ── Billing History ── */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <History className="h-5 w-5 text-slate-500" />
            <h2 className="font-semibold text-slate-900">Riwayat Pembayaran</h2>
          </div>

          {invoices.length === 0 ? (
            <div className="text-center py-6">
              <Receipt className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">Belum ada riwayat pembayaran.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-brand-100/30 hover:bg-white transition-colors cursor-pointer">
                  <div className="h-9 w-9 rounded-lg bg-brand-50 flex items-center justify-center">
                    <Receipt className="h-4 w-4 text-brand-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-800">{inv.invoiceNumber}</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase">{inv.status}</span>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-2">
                      <span>{inv.planName}</span><span>•</span><span>{inv.paymentMethod}</span><span>•</span><span>{formatDate(inv.createdAt)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-800">{formatRupiah(inv.total)}</div>
                    <button className="text-xs text-brand-600 hover:underline flex items-center gap-1 mt-0.5">
                      <Download className="h-3 w-3" />PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
