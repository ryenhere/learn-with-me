import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import {
  auth,
  trackEvent,
  mapFirebaseError,
} from "../lib/firebase";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  User as FirebaseUser,
} from "firebase/auth";

// ── Types ──
export interface AppUser {
  uid: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  avatar: string;
  role: "student" | "teacher" | "admin";
  createdAt: string;
}

interface AuthState {
  firebaseUser: FirebaseUser | null;
  user: AppUser | null;
  isAuthenticated: boolean;
  isVerified: boolean;
  isLoading: boolean;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (fullName: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  sendVerificationEmail: () => Promise<AuthResult>;
  resendVerification: () => Promise<AuthResult>;
  refreshVerificationStatus: () => Promise<boolean>;
  forgotPassword: (email: string) => Promise<AuthResult>;
  googleLogin: () => Promise<AuthResult>;
}

// ── Helpers ──
function firebaseUserToAppUser(fb: FirebaseUser, displayName?: string): AppUser {
  return {
    uid: fb.uid,
    fullName: displayName || fb.displayName || fb.email?.split("@")[0] || "User",
    email: fb.email || "",
    emailVerified: fb.emailVerified,
    avatar: (displayName || fb.displayName || fb.email || "U").charAt(0).toUpperCase(),
    role: "student",
    createdAt: fb.metadata.creationTime || new Date().toISOString(),
  };
}

// ── Cooldown tracker (in-memory) ──
let lastResendTime = 0;
const RESEND_COOLDOWN_MS = 60_000; // 60 seconds

// ── Context ──
const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    firebaseUser: null,
    user: null,
    isAuthenticated: false,
    isVerified: false,
    isLoading: true,
  });

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const appUser = firebaseUserToAppUser(fbUser);
        setState({
          firebaseUser: fbUser,
          user: appUser,
          isAuthenticated: true,
          isVerified: fbUser.emailVerified,
          isLoading: false,
        });
      } else {
        setState({
          firebaseUser: null,
          user: null,
          isAuthenticated: false,
          isVerified: false,
          isLoading: false,
        });
      }
    });
    return unsubscribe;
  }, []);

  // ── Register ──
  const register = useCallback(async (fullName: string, email: string, password: string): Promise<AuthResult> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Set display name
      await updateProfile(userCredential.user, { displayName: fullName });

      // Send verification email
      await sendEmailVerification(userCredential.user);
      lastResendTime = Date.now();

      trackEvent("register_success", { method: "email" });
      trackEvent("verification_sent", { email });

      console.log(`[Firebase] Verification email sent to: ${email}`);

      return { ok: true };
    } catch (err: any) {
      console.error("[Firebase] Register error:", err);
      return { ok: false, error: mapFirebaseError(err.code) };
    }
  }, []);

  // ── Login ──
  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // Check verification
      if (!userCredential.user.emailVerified) {
        // Resend verification automatically if not verified
        try {
          await sendEmailVerification(userCredential.user);
          lastResendTime = Date.now();
          trackEvent("verification_sent", { email, reason: "unverified_login" });
        } catch {}
        return {
          ok: false,
          error: "Email belum diverifikasi. Kami sudah mengirim ulang link verifikasi ke email kamu. Silakan cek inbox.",
        };
      }

      trackEvent("login_success", { method: "email" });

      return { ok: true };
    } catch (err: any) {
      console.error("[Firebase] Login error:", err);
      return { ok: false, error: mapFirebaseError(err.code) };
    }
  }, []);

  // ── Logout ──
  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      trackEvent("logout");
    } catch (err) {
      console.error("[Firebase] Logout error:", err);
    }
  }, []);

  // ── Send verification (for current user) ──
  const sendVerificationEmail = useCallback(async (): Promise<AuthResult> => {
    const fbUser = auth.currentUser;
    if (!fbUser) return { ok: false, error: "Tidak ada user yang login." };
    if (fbUser.emailVerified) return { ok: true };

    try {
      await sendEmailVerification(fbUser);
      lastResendTime = Date.now();
      trackEvent("verification_sent", { email: fbUser.email || "" });
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: mapFirebaseError(err.code) };
    }
  }, []);

  // ── Resend verification (with cooldown) ──
  const resendVerification = useCallback(async (): Promise<AuthResult> => {
    const now = Date.now();
    if (now - lastResendTime < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - lastResendTime)) / 1000);
      return { ok: false, error: `Tunggu ${waitSec} detik sebelum kirim ulang.` };
    }
    return sendVerificationEmail();
  }, [sendVerificationEmail]);

  // ── Refresh verification status ──
  const refreshVerificationStatus = useCallback(async (): Promise<boolean> => {
    const fbUser = auth.currentUser;
    if (!fbUser) return false;
    try {
      await fbUser.reload();
      const isNowVerified = fbUser.emailVerified;
      if (isNowVerified) {
        trackEvent("verification_complete");
        setState((prev) => ({
          ...prev,
          isVerified: true,
          user: prev.user ? { ...prev.user, emailVerified: true } : null,
        }));
      }
      return isNowVerified;
    } catch {
      return fbUser.emailVerified;
    }
  }, []);

  // ── Forgot Password ──
  const forgotPassword = useCallback(async (email: string): Promise<AuthResult> => {
    try {
      await sendPasswordResetEmail(auth, email);
      trackEvent("password_reset_requested", { email });
      console.log(`[Firebase] Password reset email sent to: ${email}`);
      return { ok: true };
    } catch (err: any) {
      // Don't reveal if email exists or not (still show generic message)
      console.error("[Firebase] Forgot password error:", err);
      return { ok: true, error: "Jika email terdaftar, link reset password sudah dikirim." };
    }
  }, []);

  // ── Google Login ──
  const googleLogin = useCallback(async (): Promise<AuthResult> => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);

      // Google accounts are auto-verified
      trackEvent("login_success", { method: "google" });

      // Wait for onAuthStateChanged to update
      return { ok: true };
    } catch (err: any) {
      console.error("[Firebase] Google login error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        return { ok: false, error: "Popup login ditutup. Silakan coba lagi." };
      }
      return { ok: false, error: mapFirebaseError(err.code) };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        sendVerificationEmail,
        resendVerification,
        refreshVerificationStatus,
        forgotPassword,
        googleLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ── Hook ──
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
