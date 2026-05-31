// ── Production Monitoring & Logging Service ──
// In production, replace console.log with Sentry, LogRocket, or Datadog.

import { isProd } from "../config/env";

// ── Log levels ──
type LogLevel = "info" | "warn" | "error" | "debug";

interface LogEntry {
  level: LogLevel;
  message: string;
  data?: Record<string, any>;
  timestamp: string;
  sessionId: string;
}

let sessionId = "";
function getSessionId(): string {
  if (!sessionId) {
    sessionId = "sess_" + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  }
  return sessionId;
}

function createLogEntry(level: LogLevel, message: string, data?: Record<string, any>): LogEntry {
  return {
    level,
    message,
    data,
    timestamp: new Date().toISOString(),
    sessionId: getSessionId(),
  };
}

function log(level: LogLevel, message: string, data?: Record<string, any>) {
  const entry = createLogEntry(level, message, data);

  if (isProd) {
    // In production: send to external monitoring service
    // Sentry.addBreadcrumb({ message, data, level: level === "error" ? "error" : "info" });
    // LogRocket.log(message, data);
    if (level === "error" || level === "warn") {
      // Sentry.captureMessage(message, { level, extra: data });
    }
  }

  // Always log to console for debugging
  const prefix = `[${entry.timestamp.slice(11, 19)}][${level.toUpperCase()}]`;
  switch (level) {
    case "error":
      console.error(prefix, message, data || "");
      break;
    case "warn":
      console.warn(prefix, message, data || "");
      break;
    case "debug":
      if (!isProd) console.debug(prefix, message, data || "");
      break;
    default:
      console.log(prefix, message, data || "");
  }
}

// ── Public API ──
export const monitoring = {
  info: (message: string, data?: Record<string, any>) => log("info", message, data),
  warn: (message: string, data?: Record<string, any>) => log("warn", message, data),
  error: (message: string, data?: Record<string, any>) => log("error", message, data),
  debug: (message: string, data?: Record<string, any>) => log("debug", message, data),

  // Track business events
  track: (eventName: string, properties?: Record<string, any>) => {
    createLogEntry("info", `[Event] ${eventName}`, properties);
    console.log(`[Analytics] ${eventName}`, properties || "");

    // In production:
    // mixpanel.track(eventName, properties);
    // amplitude.track(eventName, properties);
    // gtag("event", eventName, properties);

    // Also track in Firebase Analytics
    try {
      const { trackEvent } = require("../lib/firebase");
      trackEvent(eventName, properties);
    } catch {}
  },

  // API call tracking
  apiCall: (endpoint: string, method: string, status: number, durationMs: number) => {
    createLogEntry("info", `API ${method} ${endpoint}`, { status, durationMs });
    if (status >= 400) {
      monitoring.warn(`API error: ${method} ${endpoint}`, { status, durationMs });
    }
    if (status >= 500) {
      monitoring.error(`API server error: ${method} ${endpoint}`, { status, durationMs });
    }
  },

  // Payment events
  payment: {
    started: (planId: string, method: string) =>
      monitoring.track("checkout_started", { planId, method }),
    success: (planId: string, method: string, amount: number) =>
      monitoring.track("payment_success", { planId, method, amount: String(amount) }),
    failed: (planId: string, method: string, reason: string) =>
      monitoring.track("payment_failed", { planId, method, reason }),
    subscriptionActivated: (planId: string) =>
      monitoring.track("subscription_activated", { planId }),
  },

  // Auth events
  auth: {
    registerSuccess: (method: string) =>
      monitoring.track("register_success", { method }),
    loginSuccess: (method: string) =>
      monitoring.track("login_success", { method }),
    loginFailed: (reason: string) =>
      monitoring.track("login_failed", { reason }),
    logout: () =>
      monitoring.track("logout"),
    verificationSent: () =>
      monitoring.track("verification_sent"),
    verificationComplete: () =>
      monitoring.track("verification_complete"),
  },

  // Performance
  performance: {
    pageLoad: (pageName: string, durationMs: number) =>
      monitoring.info(`[Perf] Page load: ${pageName}`, { durationMs }),
    apiLatency: (endpoint: string, durationMs: number) =>
      monitoring.info(`[Perf] API latency: ${endpoint}`, { durationMs }),
  },
};
