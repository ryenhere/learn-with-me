import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { useSubscription } from "./SubscriptionContext";

// ── Types ──
export type FeatureType = "chat" | "upload" | "quiz" | "flashcard" | "summary";

export interface UsageLimit {
  feature: FeatureType;
  used: number;
  limit: number;
  resetDate: string;
}

interface UsageContextType {
  usage: Record<FeatureType, UsageLimit>;
  canUse: (feature: FeatureType) => boolean;
  useFeature: (feature: FeatureType, count?: number) => boolean;
  getRemaining: (feature: FeatureType) => number;
  getUsagePercent: (feature: FeatureType) => number;
  isNearLimit: (feature: FeatureType) => boolean;
  resetUsage: () => void;
}

// ── Free plan limits ──
const FREE_LIMITS: Record<FeatureType, number> = {
  chat: 15,
  upload: 3,
  quiz: 5,
  flashcard: 10,
  summary: 5,
};

const USAGE_KEY = "belajarai_usage";

function getMonthReset(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function buildDefaultUsage(): Record<FeatureType, UsageLimit> {
  const resetDate = getMonthReset();
  return {
    chat: { feature: "chat", used: 0, limit: FREE_LIMITS.chat, resetDate },
    upload: { feature: "upload", used: 0, limit: FREE_LIMITS.upload, resetDate },
    quiz: { feature: "quiz", used: 0, limit: FREE_LIMITS.quiz, resetDate },
    flashcard: { feature: "flashcard", used: 0, limit: FREE_LIMITS.flashcard, resetDate },
    summary: { feature: "summary", used: 0, limit: FREE_LIMITS.summary, resetDate },
  };
}

const UsageContext = createContext<UsageContextType | null>(null);

export function UsageProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { isPro } = useSubscription();
  const [usage, setUsage] = useState<Record<FeatureType, UsageLimit>>(buildDefaultUsage());

  useEffect(() => {
    if (!user) {
      setUsage(buildDefaultUsage());
      return;
    }
    try {
      const raw = localStorage.getItem(`${USAGE_KEY}_${user.uid}`);
      if (raw) {
        const parsed: Record<FeatureType, UsageLimit> = JSON.parse(raw);
        // Check if needs monthly reset
        const now = new Date();
        const firstEntry = parsed.chat || parsed.summary || parsed.quiz;
        if (firstEntry && new Date(firstEntry.resetDate) < now) {
          // Reset for new month
          const fresh = buildDefaultUsage();
          setUsage(fresh);
          localStorage.setItem(`${USAGE_KEY}_${user.uid}`, JSON.stringify(fresh));
          return;
        }
        setUsage(parsed);
      } else {
        const fresh = buildDefaultUsage();
        setUsage(fresh);
        localStorage.setItem(`${USAGE_KEY}_${user.uid}`, JSON.stringify(fresh));
      }
    } catch {
      const fresh = buildDefaultUsage();
      setUsage(fresh);
    }
  }, [user]);

  const saveUsage = (u: Record<FeatureType, UsageLimit>) => {
    if (!user) return;
    localStorage.setItem(`${USAGE_KEY}_${user.uid}`, JSON.stringify(u));
  };

  const canUse = useCallback(
    (feature: FeatureType): boolean => {
      if (isPro) return true;
      return usage[feature] ? usage[feature].used < usage[feature].limit : false;
    },
    [usage, isPro],
  );

  const useFeature = useCallback(
    (feature: FeatureType, count = 1): boolean => {
      if (isPro) return true;
      if (!canUse(feature)) return false;
      const updated = {
        ...usage,
        [feature]: { ...usage[feature], used: usage[feature].used + count },
      };
      setUsage(updated);
      saveUsage(updated);
      return true;
    },
    [usage, isPro, canUse],
  );

  const getRemaining = useCallback(
    (feature: FeatureType): number => {
      if (isPro) return Infinity;
      return Math.max(0, usage[feature]?.limit - usage[feature]?.used || 0);
    },
    [usage, isPro],
  );

  const getUsagePercent = useCallback(
    (feature: FeatureType): number => {
      if (isPro) return 0;
      const u = usage[feature];
      if (!u || u.limit === 0) return 0;
      return Math.min(100, Math.round((u.used / u.limit) * 100));
    },
    [usage, isPro],
  );

  const isNearLimit = useCallback(
    (feature: FeatureType): boolean => {
      return getUsagePercent(feature) >= 80;
    },
    [getUsagePercent],
  );

  const resetUsage = useCallback(() => {
    const fresh = buildDefaultUsage();
    setUsage(fresh);
    if (user) localStorage.setItem(`${USAGE_KEY}_${user.uid}`, JSON.stringify(fresh));
  }, [user]);

  return (
    <UsageContext.Provider value={{ usage, canUse, useFeature, getRemaining, getUsagePercent, isNearLimit, resetUsage }}>
      {children}
    </UsageContext.Provider>
  );
}

export function useUsage() {
  const ctx = useContext(UsageContext);
  if (!ctx) throw new Error("useUsage must be used within UsageProvider");
  return ctx;
}
