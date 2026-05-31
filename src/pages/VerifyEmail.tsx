import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sparkles, Loader2, AlertCircle, CheckCircle2, Mail, ArrowRight, RefreshCw, Clock, ShieldCheck } from "lucide-react";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const {
    firebaseUser,
    isVerified,
    isLoading: authLoading,
    refreshVerificationStatus,
    resendVerification,
    logout,
  } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // If already verified, redirect to dashboard
  useEffect(() => {
    if (isVerified && !authLoading) {
      navigate("/dashboard", { replace: true });
    }
  }, [isVerified, authLoading, navigate]);

  // If no user, redirect to login
  useEffect(() => {
    if (!authLoading && !firebaseUser) {
      navigate("/login", { replace: true });
    }
  }, [authLoading, firebaseUser, navigate]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const verified = await refreshVerificationStatus();
      if (verified) {
        setSuccessMsg("Email berhasil diverifikasi! 🎉 Mengalihkan...");
        setTimeout(() => navigate("/dashboard", { replace: true }), 1500);
      } else {
        setErrorMsg("Email belum diverifikasi. Cek inbox atau kirim ulang verifikasi.");
      }
    } catch {
      setErrorMsg("Gagal mengecek status. Coba lagi.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setResending(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const result = await resendVerification();
      if (result.ok) {
        setSuccessMsg("Link verifikasi baru sudah dikirim! Cek inbox kamu.");
        setResendCooldown(60);
        const interval = setInterval(() => {
          setResendCooldown((prev) => {
            if (prev <= 1) { clearInterval(interval); return 0; }
            return prev - 1;
          });
        }, 1000);
      } else {
        setErrorMsg(result.error || "Gagal mengirim ulang.");
      }
    } catch {
      setErrorMsg("Terjadi kesalahan. Coba lagi.");
    } finally {
      setResending(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  if (!firebaseUser) return null;

  const userEmail = firebaseUser.email || "";

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <div className="w-full max-w-[440px]">
        <Link to="/" className="inline-flex items-center gap-2 mb-8">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg text-slate-900">Belajar<span className="text-brand-600">AI</span></span>
        </Link>

        {isVerified ? (
          <>
            <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 text-center mb-2">Email Terverifikasi! 🎉</h2>
            <p className="text-slate-500 text-center mb-4">Akunmu sudah aktif. Mengalihkan ke dashboard...</p>
            <div className="text-center">
              <Link to="/dashboard" className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2">
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="h-16 w-16 rounded-full bg-brand-100 flex items-center justify-center mx-auto mb-6">
              <Mail className="h-8 w-8 text-brand-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 text-center mb-2">Verifikasi Email Kamu ✉️</h2>
            <p className="text-slate-500 text-center mb-2">
              Kami sudah mengirim link verifikasi ke
            </p>
            <p className="text-brand-700 font-semibold text-center mb-6 break-all">{userEmail}</p>

            {/* Info card */}
            <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-brand-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-brand-800 mb-1">Firebase Email Verification</p>
                  <p className="text-xs text-brand-600 leading-relaxed">
                    Klik link verifikasi di email dari <strong>belajar-ai-1737f.firebaseapp.com</strong>.
                    Cek juga folder <strong>Spam</strong> atau <strong>Promotions</strong> jika tidak muncul.
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="flex-1">{errorMsg}</span>
                <button onClick={() => setErrorMsg("")} className="text-red-400 hover:text-red-600">✕</button>
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-sm text-emerald-700">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                <span className="flex-1">{successMsg}</span>
                <button onClick={() => setSuccessMsg("")} className="text-emerald-400 hover:text-emerald-600">✕</button>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="w-full gradient-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                {refreshing ? "Mengecek..." : "Cek Status Verifikasi"}
              </button>

              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-brand-100" />
                <span className="text-xs text-slate-400">atau</span>
                <div className="flex-1 h-px bg-brand-100" />
              </div>

              <button
                onClick={handleResend}
                disabled={resending || resendCooldown > 0}
                className="w-full py-3 rounded-xl border-2 border-brand-100 text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
              >
                {resending ? <Loader2 className="h-4 w-4 animate-spin" /> : resendCooldown > 0 ? <Clock className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                {resendCooldown > 0 ? `Kirim Ulang (${resendCooldown}s)` : "Kirim Ulang Email Verifikasi"}
              </button>
            </div>

            <div className="mt-6 flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Link berlaku ~1 jam
              </span>
              <button
                onClick={async () => { await logout(); navigate("/login", { replace: true }); }}
                className="text-slate-500 hover:text-red-500 transition-colors font-medium"
              >
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
