import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { validateRegisterForm, checkPasswordStrength, getPasswordStrengthLabel } from "../utils/validation";
import { Sparkles, Eye, EyeOff, Mail, User, Lock, Loader2, AlertCircle, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const { register, googleLogin } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const pwStrength = getPasswordStrengthLabel(password);
  const pwChecks = checkPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    const validation = validateRegisterForm({ fullName, email, password, confirmPassword });
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    setLoading(true);
    try {
      const result = await register(fullName, email, password);
      if (result.ok) {
        setSuccess(true);
        // Will redirect to verify-email page on next render
      } else {
        setServerError(result.error || "Registrasi gagal.");
      }
    } catch {
      setServerError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    setServerError("");
    try {
      const result = await googleLogin();
      if (result.ok) {
        navigate("/dashboard", { replace: true });
      } else {
        setServerError(result.error || "Google login gagal.");
      }
    } catch {
      setServerError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setGoogleLoading(false);
    }
  };

  // Success state — redirect to verify email
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-6">
        <div className="w-full max-w-[440px] text-center">
          <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="h-10 w-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Cek Email Kamu! ✉️</h2>
          <p className="text-slate-500 mb-6 leading-relaxed">
            Kami sudah mengirim link verifikasi ke <strong>{email}</strong>.
            Klik link tersebut untuk mengaktifkan akunmu.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-left mb-6">
            <p className="text-xs font-semibold text-amber-800 mb-2">🧪 Mode Demo:</p>
            <p className="text-xs text-amber-700">
              Cek browser console untuk link verifikasi. Atau langsung ke{" "}
              <Link to={`/verify-email?email=${encodeURIComponent(email)}`} className="text-brand-600 font-semibold hover:underline">
                halaman verifikasi
              </Link>.
            </p>
          </div>
          <Link to="/login" className="text-sm text-brand-600 font-semibold hover:underline">Kembali ke login →</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left - Brand */}
      <div className="hidden lg:flex w-[45%] bg-gradient-to-br from-brand-600 via-brand-700 to-accent-700 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[350px] h-[350px] bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-11 w-11 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur group-hover:bg-white/30 transition-colors">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <span className="font-bold text-2xl text-white">Belajar<span className="text-brand-200">AI</span></span>
          </Link>

          <div className="mt-24">
            <h1 className="text-[56px] font-extrabold text-white leading-[1.05] tracking-tight">
              Mulai Belajar<br />dengan AI
            </h1>
            <p className="mt-5 text-brand-100 text-lg leading-relaxed max-w-sm">
              Setiap pelajar Indonesia berhak punya AI tutor pribadi. Gratis, tanpa kartu kredit.
            </p>
          </div>

          <div className="mt-14 space-y-3">
            {["AI Tutor 24/7 siap membantu", "Rangkuman otomatis dari materi", "Quiz & flashcard generator"].map((item) => (
              <div key={item} className="flex items-center gap-3 text-white/80">
                <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-sm text-white/50">
          <div className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
          Gratis selamanya • No Credit Card
        </div>
      </div>

      {/* Right - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 bg-white">
        <div className="w-full max-w-[440px]">
          <div className="lg:hidden mb-10 text-center">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-xl text-slate-900">Belajar<span className="text-brand-600">AI</span></span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-[32px] font-bold text-slate-900 tracking-tight">Buat Akun Gratis</h2>
            <p className="mt-2 text-slate-500">
              Sudah punya akun?{" "}
              <Link to="/login" className="text-brand-600 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>

          {serverError && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span className="flex-1">{serverError}</span>
              <button onClick={() => setServerError("")} className="text-red-400 hover:text-red-600">✕</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => { setFullName(e.target.value); setErrors((prev) => ({ ...prev, fullName: "" })); }}
                  placeholder="Nama kamu"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm transition-all ${errors.fullName ? "border-red-300 bg-red-50" : "border-brand-100/50 bg-slate-50"} focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent`}
                />
              </div>
              {errors.fullName && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.fullName}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: "" })); }}
                  placeholder="nama@email.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm transition-all ${errors.email ? "border-red-300 bg-red-50" : "border-brand-100/50 bg-slate-50"} focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent`}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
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

              {/* Password strength */}
              {password.length > 0 && (
                <div className="mt-2 space-y-2">
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${pwStrength.color}`} style={{ width: pwStrength.width }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium ${pwStrength.color.replace("bg-", "text-")}`}>{pwStrength.label}</span>
                    <div className="flex gap-3 text-xs">
                      {[
                        { ok: pwChecks.minLength, label: "8+ char" },
                        { ok: pwChecks.hasUpper, label: "A-Z" },
                        { ok: pwChecks.hasLower, label: "a-z" },
                        { ok: pwChecks.hasNumber, label: "0-9" },
                      ].map((check) => (
                        <span key={check.label} className={`flex items-center gap-0.5 ${check.ok ? "text-emerald-600" : "text-slate-400"}`}>
                          {check.ok ? <CheckCircle2 className="h-3 w-3" /> : <span className="h-3 w-3 rounded-full border border-current opacity-40" />}
                          {check.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {errors.password && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Konfirmasi Password</label>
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
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Membuat akun...</> : <><ArrowRight className="h-4 w-4" /> Daftar Gratis</>}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-brand-100" /></div>
              <div className="relative flex justify-center text-xs"><span className="px-4 bg-white text-slate-400">atau daftar dengan</span></div>
            </div>
            <button onClick={handleGoogle} disabled={googleLoading} className="mt-4 w-full flex items-center justify-center gap-3 py-3 rounded-xl border-2 border-brand-100 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50">
              {googleLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              Google
            </button>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            Dengan mendaftar, kamu menyetujui <a href="#" className="text-brand-600 hover:underline">Terms of Service</a> dan <a href="#" className="text-brand-600 hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
}
