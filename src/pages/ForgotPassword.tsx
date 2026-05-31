import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { validateForgotPasswordForm } from "../utils/validation";
import { Sparkles, Mail, Loader2, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    const validation = validateForgotPasswordForm({ email });
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    setLoading(true);
    try {
      await forgotPassword(email);
      // Firebase always returns ok to prevent email enumeration
      setSent(true);
    } catch {
      // Still show success to prevent enumeration
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <div className="w-full max-w-[440px]">
        <Link to="/" className="inline-flex items-center gap-2 mb-8">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg text-slate-900">Belajar<span className="text-brand-600">AI</span></span>
        </Link>

        {sent ? (
          <>
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Cek Email Kamu! ✉️</h2>
            <p className="text-slate-500 mb-6 leading-relaxed">
              Jika email <strong>{email}</strong> terdaftar, kami sudah mengirim link reset password dari Firebase.
              Cek inbox, spam, atau folder promotions.
            </p>
            <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 mb-6">
              <p className="text-xs text-brand-700 leading-relaxed">
                📧 Email dikirim dari: <strong>belajar-ai-1737f.firebaseapp.com</strong>
              </p>
            </div>
            <div className="space-y-3">
              <Link to="/login" className="block text-center text-sm text-brand-600 font-semibold hover:underline">
                Kembali ke login →
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="h-16 w-16 rounded-full bg-brand-100 flex items-center justify-center mb-6">
              <Mail className="h-8 w-8 text-brand-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Lupa Password?</h2>
            <p className="text-slate-500 mb-6">
              Masukkan email yang terdaftar. Kami akan kirim link reset password via Firebase.
            </p>

            {serverError && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="flex-1">{serverError}</span>
                <button onClick={() => setServerError("")} className="text-red-400 hover:text-red-600">✕</button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrors({}); }}
                    placeholder="nama@email.com"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm transition-all ${errors.email ? "border-red-300 bg-red-50" : "border-brand-100/50 bg-slate-50"} focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent`}
                  />
                </div>
                {errors.email && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.email}</p>}
              </div>

              <button type="submit" disabled={loading} className="w-full gradient-btn py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengirim...</> : "Kirim Link Reset Password"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link to="/login" className="text-sm text-brand-600 font-semibold hover:underline flex items-center justify-center gap-1">
                <ArrowRight className="h-4 w-4 rotate-180" /> Kembali ke login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
