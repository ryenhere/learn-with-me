// ── Midtrans Production Snap Integration ──
// Docs: https://docs.midtrans.com/docs/snap-snap-integration-guide
//
// ⚠️ ARCHITECTURE:
//    SERVER_KEY  → backend only (NEVER frontend)
//    CLIENT_KEY  → frontend safe (for Snap JS embed)
//    snap_token  → fetched from backend POST /api/payment/midtrans/create

// import { ENV } from "../config/env"; // unused — client key is inline

// ── Production credentials ──
// ⚠️ SERVER KEY → BACKEND env var only (MIDTRANS_SERVER_KEY)
//    Used only at: POST /api/payment/midtrans/create + webhook verification
const MIDTRANS_CONFIG = {
  clientKey: import.meta.env.VITE_MIDTRANS_CLIENT_KEY || "", // Frontend-safe: used for Snap JS embed
  snapEmbedUrl: "https://app.midtrans.com/snap/snap.js",
  snapSandboxUrl: "https://app.sandbox.midtrans.com/snap/snap.js",
  isProduction: true,
};

// ── Types ──
export interface MidtransSnapResult {
  status_code: string;
  status_message: string;
  transaction_id: string;
  order_id: string;
  gross_amount: string;
  payment_type: string;
  transaction_time: string;
  transaction_status: string;
  fraud_status?: string;
  bank?: string;
  va_numbers?: { bank: string; va_number: string }[];
  bill_key?: string;
  biller_code?: string;
  pdf_url?: string;
  finish_redirect_url?: string;
}

export interface MidtransTransactionPayload {
  transaction_details: {
    order_id: string;
    gross_amount: number;
  };
  item_details: {
    id: string;
    price: number;
    quantity: number;
    name: string;
    category?: string;
  }[];
  customer_details: {
    first_name: string;
    email: string;
    phone?: string;
  };
  enabled_payments?: string[];
  callbacks?: {
    finish?: string;
  };
}

// ── Generate unique order ID (production pattern) ──
export function generateOrderId(prefix = "BAI"): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

// ── Load Snap JS script dynamically ──
let snapLoaded = false;

export function loadMidtransSnap(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (snapLoaded) return resolve();
    if ((window as any).snap) {
      snapLoaded = true;
      return resolve();
    }

    const script = document.createElement("script");
    script.src = MIDTRANS_CONFIG.isProduction
      ? MIDTRANS_CONFIG.snapEmbedUrl
      : MIDTRANS_CONFIG.snapSandboxUrl;
    script.setAttribute("data-client-key", MIDTRANS_CONFIG.clientKey);
    script.async = true;
    script.onload = () => {
      snapLoaded = true;
      resolve();
    };
    script.onerror = () => reject(new Error("Gagal memuat Midtrans Snap JS."));
    document.head.appendChild(script);
  });
}

// ── Build transaction payload for backend ──
export function buildTransactionPayload(params: {
  planId: string;
  planName: string;
  basePrice: number;
  taxAmount: number;
  totalAmount: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
}): MidtransTransactionPayload {
  return {
    transaction_details: {
      order_id: generateOrderId(),
      gross_amount: params.totalAmount,
    },
    item_details: [
      {
        id: params.planId,
        price: params.basePrice,
        quantity: 1,
        name: params.planName,
        category: "Subscription",
      },
      {
        id: "PPN",
        price: params.taxAmount,
        quantity: 1,
        name: "PPN 11%",
        category: "Tax",
      },
    ],
    customer_details: {
      first_name: params.buyerName,
      email: params.buyerEmail,
      phone: params.buyerPhone || "",
    },
    enabled_payments: [
      "qris",
      "shopeepay",
    ],
    callbacks: {
      finish: `${window.location.origin}/checkout/success`,
    },
  };
}

// ── Open Snap modal (production) ──
// snapToken comes from backend: POST /api/payment/midtrans/create
export function openSnapModal(
  snapToken: string,
  callbacks: {
    onSuccess: (result: MidtransSnapResult) => void;
    onPending: (result: MidtransSnapResult) => void;
    onError: (result: MidtransSnapResult) => void;
    onClose: () => void;
  },
  embedId = "snap-container"
): void {
  const snap = (window as any).snap;
  if (!snap) {
    callbacks.onError({
      status_code: "500",
      status_message: "Midtrans Snap JS belum dimuat",
      transaction_id: "",
      order_id: "",
      gross_amount: "0",
      payment_type: "",
      transaction_time: "",
      transaction_status: "error",
    } as MidtransSnapResult);
    return;
  }

  try {
    snap.embed(snapToken, {
      embedId,
      onSuccess: (result: MidtransSnapResult) => {
        console.log("[Midtrans] ✅ Payment success:", result.order_id);
        callbacks.onSuccess(result);
      },
      onPending: (result: MidtransSnapResult) => {
        console.log("[Midtrans] ⏳ Payment pending:", result.order_id);
        callbacks.onPending(result);
      },
      onError: (result: MidtransSnapResult) => {
        console.error("[Midtrans] ❌ Payment error:", result);
        callbacks.onError(result);
      },
      onClose: () => {
        console.log("[Midtrans] Popup closed");
        callbacks.onClose();
      },
    });
  } catch (err) {
    console.error("[Midtrans] snap.embed error:", err);
    callbacks.onError({
      status_code: "500",
      status_message: "Gagal membuka Snap modal",
      transaction_id: "",
      order_id: "",
      gross_amount: "0",
      payment_type: "",
      transaction_time: "",
      transaction_status: "error",
    } as MidtransSnapResult);
  }
}

// ── Simulate snap_token (DEMO ONLY — remove in production) ──
// In production, this token comes from YOUR backend after creating the transaction
export function simulateSnapToken(orderId: string): string {
  return `snap_token_demo_${orderId}_${Date.now()}`;
}

// ── Payment method display config ──
export const MIDTRANS_PAYMENT_METHODS = [
  {
    id: "qris",
    name: "QRIS",
    desc: "Scan pakai GoPay, OVO, DANA, LinkAja, atau mobile banking",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    id: "shopeepay",
    name: "ShopeePay",
    desc: "Bayar via aplikasi Shopee",
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
];
