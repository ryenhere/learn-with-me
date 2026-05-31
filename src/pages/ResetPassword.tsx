import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { auth } from "../lib/firebase";
import { mapFirebaseError } from "../lib/firebase";
import { verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth";
import { validateResetPasswordForm, checkPasswordStrength, getPasswordStrengthLabel } from "../utils/validation";
import { Sparkles, Eye, EyeOff, Lock, ShieldCheck, Loader2, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const oobCode = searchParams.get("oobCode") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);

  const pwStrength = getPasswordStrengthLabel(password);
  const pwChecks = checkPasswordStrength(password);

  // Verify oobCode on mount
  useEffect(() => {
    if (!oobCode) {
      setServerError("Link reset password tidak valid. Silakan kirim ulang permintaan.");
      setVerifying(false);
      return;
    }
    verifyPasswordResetCode(auth, oobCode)
      .then((verifiedEmail) => {
        setEmail(verifiedEmail);
        setVerifying(false);
      })
      .catch((err) => {
        setServerError(mapFirebaseError(err.code));
        setVerifying(false);
      });
  }, [oobCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oobCode) return;
    setServerError("");

    const validation = validateResetPasswordForm({ password, confirmPassword });
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    setLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setSuccess(true);
      setTimeout(() => navigate("/login", { replace: true }), 3000);
    } catch (err: any) {
      setServerError(mapFirebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  // ── Loading state ──
  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-6">
        <div className="text-center max-w-sm">
          <Loader2 className="h-10 w-10 text-brand-500 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900 mb-2">Memverifikasi link...</h2>
          <p className="text-sm text-slate-500">Mohon tunggu sebentar.</p>
        </div>
      </div>
    );
  }

  // ── Invalid / expired token ──
  if (!oobCode || (serverError && !success)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-6">
        <div className="w-full max-w-[440px] text-center">
          <div className="h-16 w-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="h-8 w-8 text-amber-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Link Tidak Valid</h2>
          <p className="text-slate-500 mb-6">{serverError || "Link reset password tidak valid atau sudah kadaluarsa."}</p>
          <Link to="/forgot-password" className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2">
            Kirim Ulang Reset Password
          </Link>
          <div className="mt-4">
            <Link to="/login" className="text-sm text-brand-600 font-semibold hover:underline">Kembali ke login →</Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Success ──
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-6">
        <div className="text-center max-w-sm">
          <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Password Berhasil Diubah! 🔐</h2>
          <p className="text-slate-500 mb-2">Silakan login dengan password baru kamu. Mengalihkan...</p>
          <Link to="/login" className="text-sm text-brand-600 font-semibold hover:underline">Ke login sekarang →</Link>
        </div>
      </div>
    );
  }

  // ── Reset form ──
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <div className="w-full max-w-[440px]">
        <Link to="/" className="inline-flex items-center gap-2 mb-8">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg text-slate-900">Belajar<span className="text-brand-600">AI</span></span>
        </Link>

        <div className="h-16 w-16 rounded-full bg-brand-100 flex items-center justify-center mb-6">
          <Lock className="h-8 w-8 text-brand-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Reset Password</h2>
        <p className="text-slate-500 mb-2">Buat password baru untuk <strong>{email}</strong></p>

        {serverError && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span className="flex-1">{serverError}</span>
            <button onClick={() => setServerError("")} className="text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password Baru</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors((prev) => ({ ...prev, password: "" })); }}
                placeholder="Min. 8 karakter"
                className={`w-full pl-10 pr-12 py-3 rounded-xl border text-sm transition-all ${errors.password ? "border-red-300 bg-red-50" : "border-brand-100/50 bg-slate-50"} focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent`}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {password.length > 0 && (
              <div className="mt-2 space-y-2">
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${pwStrength.color}`} style={{ width: pwStrength.width }} />
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${pwStrength.color.replace("bg-", "text-")}`}>{pwStrength.label}</span>
                  <div className="flex gap-3 text-xs">
                    {[{ ok: pwChecks.minLength, label: "8+ char" }, { ok: pwChecks.hasUpper, label: "A-Z" }, { ok: pwChecks.hasLower, label: "a-z" }, { ok: pwChecks.hasNumber, label: "0-9" }].map((c) => (
                      <span key={c.label} className={`flex items-center gap-0.5 ${c.ok ? "text-emerald-600" : "text-slate-400"}`}>
                        {c.ok ? <CheckCircle2 className="h-3 w-3" /> : <span className="h-3 w-3 rounded-full border border-current opacity-40" />}{c.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {errors.password && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.password}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Konfirmasi Password Baru</label>
            <div className="relative">
              <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setErrors((prev) => ({ ...prev, confirmPassword: "" })); }}
                placeholder="Ulangi password"
                className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm transition-all ${errors.confirmPassword ? "border-red-300 bg-red-50" : "border-brand-100/50 bg-slate-50"} focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent`}
              />
            </div>
            {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.confirmPassword}</p>}
          </div>

          <button type="submit" disabled={loading} className="w-full gradient-btn py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Menyimpan...</> : "Simpan Password Baru"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/login" className="text-sm text-brand-600 font-semibold hover:underline flex items-center justify-center gap-1">
            <ArrowRight className="h-4 w-4 rotate-180" /> Kembali ke login
          </Link>
        </div>
      </div>
    </div>
  );
}
