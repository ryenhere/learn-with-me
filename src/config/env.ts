// ── Midtrans Production Environment Configuration ──
// Server Key → backend ONLY (never here)
// Client Key → safe in frontend (used for Snap JS embed)

export const ENV = {
  NODE_ENV: "production",
  APP_URL: import.meta.env.VITE_APP_URL || "https://learningwithme.ai",
  APP_NAME: "learningwithme.ai",
  APP_DESCRIPTION: "Your Personal AI Learning Companion",
  APP_VERSION: "1.0.0",

  // ── Firebase ──
  FIREBASE_AUTH_DOMAIN: "belajar-ai-1737f.firebaseapp.com",
  FIREBASE_PROJECT_ID: "belajar-ai-1737f",

  // ── Midtrans (Production) ──
  MIDTRANS_IS_PRODUCTION: true,
  MIDTRANS_CLIENT_KEY: import.meta.env.VITE_MIDTRANS_CLIENT_KEY || "",
  MIDTRANS_MERCHANT_ID: import.meta.env.VITE_MIDTRANS_MERCHANT_ID || "",
  // SERVER KEY → backend env var only (MIDTRANS_SERVER_KEY)

  // ── Webhook ──
  WEBHOOK_URL: "https://learningwithme.ai/api/payment/midtrans/webhook",

  // ── API ──
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || "https://api.learningwithme.ai",
  API_TIMEOUT_MS: 15_000,

  // ── Monitoring ──
  SENTRY_DSN: import.meta.env.VITE_SENTRY_DSN || "",
  ENABLE_ANALYTICS: true,

  // ── Feature Flags ──
  ENABLE_GOOGLE_OAUTH: true,

  // ── Limits ──
  MAX_FILE_UPLOAD_MB: 25,
  CHAT_INPUT_MAX_LENGTH: 2000,
  QUIZ_MAX_QUESTIONS: 15,
  FLASHCARD_MAX_CARDS: 20,
} as const;

export const isProd = true;
export const isDev = false;

export const API_HEADERS = {
  "Content-Type": "application/json",
  "X-App-Version": ENV.APP_VERSION,
  "X-App-Name": ENV.APP_NAME,
};
