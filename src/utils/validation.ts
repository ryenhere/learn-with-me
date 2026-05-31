// ── Zod-inspired validation (browser-compatible, no deps) ──

export type ValidationResult = { ok: true } | { ok: false; errors: Record<string, string> };

// ── Email ──
export function validateEmail(email: string): string | null {
  if (!email) return "Email wajib diisi";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Format email tidak valid";
  return null;
}

// ── Password ──
export interface PasswordChecks {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
}

export function checkPasswordStrength(password: string): PasswordChecks {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  };
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password wajib diisi";
  const checks = checkPasswordStrength(password);
  if (!checks.minLength) return "Password minimal 8 karakter";
  if (!checks.hasUpper) return "Password harus mengandung huruf besar (A-Z)";
  if (!checks.hasLower) return "Password harus mengandung huruf kecil (a-z)";
  if (!checks.hasNumber) return "Password harus mengandung angka (0-9)";
  return null;
}

export function isPasswordValid(password: string): boolean {
  const c = checkPasswordStrength(password);
  return c.minLength && c.hasUpper && c.hasLower && c.hasNumber;
}

// ── Full Name ──
export function validateFullName(name: string): string | null {
  if (!name) return "Nama lengkap wajib diisi";
  if (name.trim().length < 3) return "Nama minimal 3 karakter";
  if (name.trim().length > 50) return "Nama maksimal 50 karakter";
  return null;
}

// ── Confirm Password ──
export function validateConfirmPassword(password: string, confirm: string): string | null {
  if (!confirm) return "Konfirmasi password wajib diisi";
  if (password !== confirm) return "Password tidak cocok";
  return null;
}

// ── Register form ──
export function validateRegisterForm(data: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  const nameErr = validateFullName(data.fullName);
  if (nameErr) errors.fullName = nameErr;
  const emailErr = validateEmail(data.email);
  if (emailErr) errors.email = emailErr;
  const pwErr = validatePassword(data.password);
  if (pwErr) errors.password = pwErr;
  const cpErr = validateConfirmPassword(data.password, data.confirmPassword);
  if (cpErr) errors.confirmPassword = cpErr;
  return Object.keys(errors).length === 0 ? { ok: true } : { ok: false, errors };
}

// ── Login form ──
export function validateLoginForm(data: { email: string; password: string }): ValidationResult {
  const errors: Record<string, string> = {};
  const emailErr = validateEmail(data.email);
  if (emailErr) errors.email = emailErr;
  if (!data.password) errors.password = "Password wajib diisi";
  return Object.keys(errors).length === 0 ? { ok: true } : { ok: false, errors };
}

// ── Forgot password form ──
export function validateForgotPasswordForm(data: { email: string }): ValidationResult {
  const errors: Record<string, string> = {};
  const emailErr = validateEmail(data.email);
  if (emailErr) errors.email = emailErr;
  return Object.keys(errors).length === 0 ? { ok: true } : { ok: false, errors };
}

// ── Reset password form ──
export function validateResetPasswordForm(data: { password: string; confirmPassword: string }): ValidationResult {
  const errors: Record<string, string> = {};
  const pwErr = validatePassword(data.password);
  if (pwErr) errors.password = pwErr;
  const cpErr = validateConfirmPassword(data.password, data.confirmPassword);
  if (cpErr) errors.confirmPassword = cpErr;
  return Object.keys(errors).length === 0 ? { ok: true } : { ok: false, errors };
}

// ── Password strength label ──
export function getPasswordStrengthLabel(password: string): { label: string; color: string; width: string } {
  const c = checkPasswordStrength(password);
  const score = [c.minLength, c.hasUpper, c.hasLower, c.hasNumber].filter(Boolean).length;
  if (password.length === 0) return { label: "", color: "bg-slate-200", width: "0%" };
  if (score <= 1) return { label: "Lemah", color: "bg-red-500", width: "25%" };
  if (score === 2) return { label: "Sedang", color: "bg-amber-500", width: "50%" };
  if (score === 3) return { label: "Kuat", color: "bg-emerald-500", width: "75%" };
  return { label: "Sangat Kuat", color: "bg-emerald-600", width: "100%" };
}
