import { initializeApp } from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
} from "firebase/auth";
import { getAnalytics, logEvent } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with persistence
export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch(console.error);

// Initialize Analytics (safe in non-browser)
export const analytics = (() => {
  try {
    return getAnalytics(app);
  } catch {
    return null;
  }
})();

// ── Analytics helpers ──
export function trackEvent(eventName: string, params?: Record<string, string>) {
  if (analytics) {
    logEvent(analytics, eventName, params);
  }
  console.log(`[Analytics] ${eventName}`, params || "");
}

// ── Error message mapper (Bahasa Indonesia) ──
export function mapFirebaseError(code: string): string {
  const map: Record<string, string> = {
    "auth/email-already-in-use": "Email ini sudah terdaftar. Silakan login atau gunakan email lain.",
    "auth/invalid-email": "Format email tidak valid.",
    "auth/weak-password": "Password terlalu lemah. Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.",
    "auth/user-not-found": "Email tidak ditemukan. Silakan daftar terlebih dahulu.",
    "auth/wrong-password": "Password salah. Silakan coba lagi.",
    "auth/invalid-credential": "Email atau password salah.",
    "auth/user-disabled": "Akun ini telah dinonaktifkan. Hubungi support.",
    "auth/too-many-requests": "Terlalu banyak percobaan. Silakan coba lagi nanti.",
    "auth/network-request-failed": "Gagal terhubung ke server. Periksa koneksi internet kamu.",
    "auth/requires-recent-login": "Silakan login ulang untuk melanjutkan.",
    "auth/invalid-action-code": "Kode verifikasi tidak valid atau sudah kadaluarsa.",
    "auth/expired-action-code": "Kode verifikasi sudah kadaluarsa. Kirim ulang.",
    "auth/operation-not-allowed": "Metode login ini belum diaktifkan.",
    "auth/popup-closed-by-user": "Popup login ditutup. Silakan coba lagi.",
  };
  return map[code] || `Terjadi kesalahan (${code}). Silakan coba lagi.`;
}

export default app;
