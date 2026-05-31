import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { PLANS, PricingPlan, calculateTax, TierLevel } from "../utils/tax";
import { generateOrderId, MidtransSnapResult } from "../services/midtrans";

// ── Types ──
export type SubscriptionStatus = "free" | "active" | "pending_payment" | "expired" | "canceled" | "failed" | "grace_period";

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  planName: string;
  status: SubscriptionStatus;
  interval: "monthly" | "yearly";
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  planId: string;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: string;
  midtransOrderId: string;
  midtransTransactionId: string;
  midtransTransactionStatus: string;
  status: "success" | "pending" | "failed" | "refunded";
  invoiceNumber: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  paymentId: string;
  invoiceNumber: string;
  subtotal: number;
  tax: number;
  total: number;
  status: string;
  createdAt: string;
  paidAt?: string;
  planName: string;
  paymentMethod: string;
  midtransOrderId: string;
}

interface MidtransSession {
  orderId: string;
  snapToken: string;
  plan: PricingPlan;
  tax: { subtotal: number; ppnAmount: number; total: number };
  buyerName: string;
  buyerEmail: string;
  createdAt: number;
}

interface SubscriptionContextType {
  subscription: Subscription | null;
  isPro: boolean;
  isLoading: boolean;
  tier: TierLevel;
  payments: PaymentRecord[];
  invoices: Invoice[];
  createMidtransTransaction: (plan: PricingPlan, buyerName: string, buyerEmail: string) => Promise<{ ok: boolean; error?: string; snapToken?: string; orderId?: string }>;
  confirmMidtransPayment: (result: MidtransSnapResult) => Promise<{ ok: boolean; error?: string; invoice?: Invoice }>;
  cancelSubscription: () => Promise<{ ok: boolean }>;
  resumeSubscription: () => Promise<{ ok: boolean }>;
  getRemainingDays: () => number;
  canAccessProFeature: () => boolean;
  canAccess: (requiredTier: TierLevel) => boolean;
}

// ── Storage keys ──
const SUB_KEY = "belajarai_subscription";
const PAYMENTS_KEY = "belajarai_payments";
const MT_SESSION_KEY = "belajarai_midtrans_session";

function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load persisted state
  useEffect(() => {
    if (!user) { setSubscription(null); setIsLoading(false); return; }
    try {
      const rawSub = localStorage.getItem(`${SUB_KEY}_${user.uid}`);
      if (rawSub) {
        const sub: Subscription = JSON.parse(rawSub);
        if (sub.status === "active" && new Date(sub.expiresAt) < new Date()) {
          sub.status = "expired";
          localStorage.setItem(`${SUB_KEY}_${user.uid}`, JSON.stringify(sub));
        }
        setSubscription(sub);
      }
      const rawPayments = localStorage.getItem(`${PAYMENTS_KEY}_${user.uid}`);
      if (rawPayments) {
        const pmts: PaymentRecord[] = JSON.parse(rawPayments);
        setPayments(pmts);
        setInvoices(
          pmts
            .filter((p) => p.status === "success")
            .map((p) => ({
              id: generateId(),
              paymentId: p.id,
              invoiceNumber: p.invoiceNumber,
              subtotal: p.amount,
              tax: p.taxAmount,
              total: p.totalAmount,
              status: "paid",
              createdAt: p.createdAt,
              paidAt: p.createdAt,
              planName: PLANS.find((pl) => pl.id === p.planId)?.name || p.planId,
              paymentMethod: p.paymentMethod,
              midtransOrderId: p.midtransOrderId,
            }))
        );
      }
    } catch {}
    setIsLoading(false);
  }, [user]);

  const saveSubscription = useCallback(
    (sub: Subscription | null) => {
      if (!user) return;
      if (sub) localStorage.setItem(`${SUB_KEY}_${user.uid}`, JSON.stringify(sub));
      else localStorage.removeItem(`${SUB_KEY}_${user.uid}`);
    },
    [user],
  );

  // ── Step 1: Create Midtrans transaction (simulate backend call) ──
  const createMidtransTransaction = useCallback(
    async (
      plan: PricingPlan,
      buyerName: string,
      buyerEmail: string,
    ): Promise<{ ok: boolean; error?: string; snapToken?: string; orderId?: string }> => {
      if (!user) return { ok: false, error: "Anda harus login." };
      if (!buyerName || !buyerEmail) return { ok: false, error: "Nama dan email wajib diisi." };

      const orderId = generateOrderId();
      const tax = calculateTax(plan);

      // ── PRODUCTION: POST /api/payment/midtrans/create to YOUR backend
      // Backend calls Midtrans Snap API with SERVER KEY → returns snap_token
      // Frontend receives snap_token → opens Snap modal
      //
      // const res = await fetch("/api/payment/midtrans/create", { ... });
      // const { snapToken } = await res.json();

      // ── DEMO: simulate snap token ──
      const snapToken = `snap_${orderId}_${Date.now()}`;

      // Store session for callbacks
      const session: MidtransSession = {
        orderId,
        snapToken,
        plan,
        tax,
        buyerName,
        buyerEmail,
        createdAt: Date.now(),
      };
      localStorage.setItem(MT_SESSION_KEY, JSON.stringify(session));

      console.log("═══════════════════════════════════════════");
      console.log("🔴 Midtrans PRODUCTION — Transaction Created");
      console.log("═══════════════════════════════════════════");
      console.log(`  Order ID      : ${orderId}`);
      console.log(`  Snap Token    : ${snapToken}`);
      console.log(`  Plan          : ${plan.name}`);
      console.log(`  Total         : Rp${tax.total.toLocaleString("id-ID")}`);
      console.log(`  Buyer         : ${buyerName} (${buyerEmail})`);
      console.log("═══════════════════════════════════════════");

      return { ok: true, snapToken, orderId };
    },
    [user],
  );

  // ── Step 2: Confirm payment (from Snap callback or webhook) ──
  const confirmMidtransPayment = useCallback(
    async (result: MidtransSnapResult): Promise<{ ok: boolean; error?: string; invoice?: Invoice }> => {
      if (!user) return { ok: false, error: "Anda harus login." };

      // Validate transaction_status from Midtrans
      if (!["settlement", "capture"].includes(result.transaction_status || "")) {
        return { ok: false, error: `Status transaksi: ${result.transaction_status}. Menunggu pembayaran.` };
      }

      const raw = localStorage.getItem(MT_SESSION_KEY);
      const session: MidtransSession | null = raw ? JSON.parse(raw) : null;
      if (!session) return { ok: false, error: "Sesi pembayaran tidak ditemukan." };

      const plan = session.plan;
      const tax = session.tax;
      const now = new Date();
      const durationDays = plan.interval === "yearly" ? 365 : 30;
      const expiresAt = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

      const payment: PaymentRecord = {
        id: "pay_" + generateId(),
        userId: user.uid,
        planId: plan.id,
        amount: tax.subtotal,
        taxAmount: tax.ppnAmount,
        totalAmount: tax.total,
        paymentMethod: result.payment_type || "unknown",
        midtransOrderId: result.order_id,
        midtransTransactionId: result.transaction_id,
        midtransTransactionStatus: result.transaction_status,
        status: "success",
        invoiceNumber: `INV-BAI-${Date.now().toString(36).toUpperCase()}`,
        createdAt: now.toISOString(),
      };

      const sub: Subscription = {
        id: "sub_" + Math.random().toString(36).substring(2, 8),
        userId: user.uid,
        planId: plan.id,
        planName: plan.name,
        status: "active",
        interval: plan.interval,
        startedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        autoRenew: true,
      };

      setSubscription(sub);
      saveSubscription(sub);

      const updatedPayments = [payment, ...payments];
      setPayments(updatedPayments);
      localStorage.setItem(`${PAYMENTS_KEY}_${user.uid}`, JSON.stringify(updatedPayments));

      const invoice: Invoice = {
        id: "inv_" + generateId(),
        paymentId: payment.id,
        invoiceNumber: payment.invoiceNumber,
        subtotal: tax.subtotal,
        tax: tax.ppnAmount,
        total: tax.total,
        status: "paid",
        createdAt: now.toISOString(),
        paidAt: now.toISOString(),
        planName: plan.name,
        paymentMethod: result.payment_type || "unknown",
        midtransOrderId: result.order_id,
      };
      setInvoices((prev) => [invoice, ...prev]);

      localStorage.removeItem(MT_SESSION_KEY);

      console.log("[Midtrans] ✅ Payment CONFIRMED:", payment.invoiceNumber);
      console.log("[Midtrans] ✅ Subscription ACTIVE → expires:", expiresAt.toISOString());

      return { ok: true, invoice };
    },
    [user, payments, saveSubscription],
  );

  const cancelSubscription = useCallback(async (): Promise<{ ok: boolean }> => {
    if (!subscription) return { ok: false };
    const updated = { ...subscription, status: "canceled" as SubscriptionStatus, autoRenew: false };
    setSubscription(updated);
    saveSubscription(updated);
    return { ok: true };
  }, [subscription, saveSubscription]);

  const resumeSubscription = useCallback(async (): Promise<{ ok: boolean }> => {
    if (!subscription || subscription.status !== "canceled") return { ok: false };
    const updated = { ...subscription, status: "active" as SubscriptionStatus, autoRenew: true };
    setSubscription(updated);
    saveSubscription(updated);
    return { ok: true };
  }, [subscription, saveSubscription]);

  const getRemainingDays = useCallback((): number => {
    if (!subscription || subscription.status !== "active") return 0;
    return Math.max(0, Math.ceil((new Date(subscription.expiresAt).getTime() - Date.now()) / 86400000));
  }, [subscription]);

  const tier = ((): TierLevel => {
    if (!subscription || subscription.status !== "active") return "free";
    const plan = PLANS.find((p) => p.id === subscription.planId);
    return plan?.tier || "free";
  })();

  const isPro = tier !== "free";

  const canAccessProFeature = useCallback((): boolean => {
    return isPro;
  }, [isPro]);

  const tierRank: Record<TierLevel, number> = { free: 0, regular: 1, pro: 2, master: 3 };
  const canAccess = useCallback(
    (requiredTier: TierLevel): boolean => tierRank[tier] >= tierRank[requiredTier],
    [tier],
  );

  return (
    <SubscriptionContext.Provider
      value={{
        subscription,
        isPro: canAccessProFeature(),
        isLoading,
        tier,
        payments,
        invoices,
        createMidtransTransaction,
        confirmMidtransPayment,
        cancelSubscription,
        resumeSubscription,
        getRemainingDays,
        canAccessProFeature,
        canAccess,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error("useSubscription must be used within SubscriptionProvider");
  return ctx;
}
