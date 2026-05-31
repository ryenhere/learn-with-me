import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSubscription } from "../context/SubscriptionContext";
import { PLANS, calculateTax, formatRupiah } from "../utils/tax";
import { loadMidtransSnap, openSnapModal, MIDTRANS_PAYMENT_METHODS, MidtransSnapResult } from "../services/midtrans";
import AppLayout from "../components/AppLayout";
import {
  Sparkles, Shield, Loader2, CheckCircle2, ArrowLeft, AlertCircle, BadgeCheck, Lock, User,
  QrCode, Smartphone, ExternalLink,
} from "lucide-react";

const iconMap: Record<string, any> = {
  qris: QrCode, shopeepay: Smartphone,
};

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createMidtransTransaction, confirmMidtransPayment } = useSubscription();

  const planId = searchParams.get("plan") || "pro-monthly";
  const plan = PLANS.find((p) => p.id === planId) || PLANS[0];
  const tax = calculateTax(plan);

  const [step, setStep] = useState<"form" | "snap" | "success">("form");
  const [buyerName, setBuyerName] = useState(user?.fullName || "");
  const [buyerEmail, setBuyerEmail] = useState(user?.email || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [snapToken, setSnapToken] = useState("");
  const [orderId, setOrderId] = useState("");
  const [invoice, setInvoice] = useState<any>(null);
  const [snapStatus, setSnapStatus] = useState<"loading" | "ready" | "error">("loading");
  const snapContainerRef = useRef<HTMLDivElement>(null);

  // Load Midtrans Snap JS on mount
  useEffect(() => {
    if (step === "snap") {
      setSnapStatus("loading");
      loadMidtransSnap()
        .then(() => setSnapStatus("ready"))
        .catch(() => setSnapStatus("error"));
    }
  }, [step]);

  // Open Snap modal when token is ready
  useEffect(() => {
    if (step === "snap" && snapStatus === "ready" && snapToken) {
      openSnapModal(snapToken, {
        onSuccess: async (result) => {
          const res = await confirmMidtransPayment(result);
          if (res.ok) {
            setInvoice(res.invoice);
            setStep("success");
          } else {
            setError(res.error || "Konfirmasi gagal.");
            setStep("form");
          }
        },
        onPending: (_result) => {
          console.log("[Midtrans] Payment pending — user will complete later");
        },
        onError: (result) => {
          setError(`Pembayaran gagal: ${result.status_message}`);
          setStep("form");
        },
        onClose: () => {
          console.log("[Midtrans] User closed Snap popup");
        },
      });
    }
  }, [step, snapStatus, snapToken]);

  // ── Step 1: Create transaction & open Snap ──
  const handlePay = async () => {
    if (!buyerName.trim() || !buyerEmail.trim()) {
      setError("Nama dan email wajib diisi.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await createMidtransTransaction(plan, buyerName.trim(), buyerEmail.trim());
      if (result.ok && result.snapToken) {
        setSnapToken(result.snapToken);
        setOrderId(result.orderId || "");
        setStep("snap");
      } else {
        setError(result.error || "Gagal membuat transaksi Midtrans.");
      }
    } catch {
      setError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  // ── Simulate success for demo ──
  const handleDemoPayment = async () => {
    if (!snapToken && !orderId) {
      setError("Buat transaksi dulu.");
      return;
    }
    setLoading(true);
    try {
      const mockResult: MidtransSnapResult = {
        status_code: "200",
        status_message: "success",
        transaction_id: "trx_midtrans_" + Date.now().toString(36),
        order_id: orderId,
        gross_amount: String(tax.total),
        payment_type: "qris",
        transaction_time: new Date().toISOString(),
        transaction_status: "settlement",
      };
      const res = await confirmMidtransPayment(mockResult);
      if (res.ok) {
        setInvoice(res.invoice);
        setStep("success");
      } else {
        setError(res.error || "Gagal.");
      }
    } catch {
      setError("Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto animate-in">
        <button onClick={() => navigate("/pricing")} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-600 mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Pricing
        </button>

        {/* ═══ SUCCESS ═══ */}
        {step === "success" && (
          <div className="text-center max-w-lg mx-auto py-8">
            <div className="h-24 w-24 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-100 to-amber-50 border border-amber-200 text-xs font-bold text-amber-700 mb-3">
              <BadgeCheck className="h-3.5 w-3.5" /> PRO ACTIVE
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Pembayaran Berhasil! 🎉</h1>
            <p className="text-slate-500 mb-2">Midtrans telah mengkonfirmasi pembayaran.</p>
            <p className="text-sm text-brand-700 font-semibold mb-8">Selamat! Kamu sekarang pengguna learningwithme.ai Pro.</p>

            {invoice && (
              <div className="glass-card p-6 text-left mb-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <Shield className="h-4 w-4 text-emerald-500" /> Invoice Midtrans
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Invoice</span><span className="font-mono text-slate-700">{invoice.invoiceNumber}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Order ID</span><span className="font-mono text-xs text-slate-500">{invoice.midtransOrderId}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Plan</span><span className="text-slate-700">{invoice.planName}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Metode</span><span className="text-slate-700 capitalize">{invoice.paymentMethod}</span></div>
                  <hr className="border-brand-100" />
                  <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>{formatRupiah(invoice.subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">PPN 11%</span><span>{formatRupiah(invoice.tax)}</span></div>
                  <div className="flex justify-between font-bold"><span className="text-slate-800">Total</span><span className="text-brand-700">{formatRupiah(invoice.total)}</span></div>
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate("/dashboard")} className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold">Mulai Belajar Pro</button>
              <button onClick={() => navigate("/settings")} className="px-6 py-3 rounded-xl border-2 border-brand-100 text-sm font-semibold text-slate-700 hover:bg-slate-50">Lihat Subscription</button>
            </div>
          </div>
        )}

        {/* ═══ SNAP MODAL ═══ */}
        {step === "snap" && (
          <div className="max-w-lg mx-auto space-y-6">
            <div className="text-center">
              <div className="h-16 w-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-200">
                <ExternalLink className="h-8 w-8 text-blue-600" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 mb-2">Midtrans Snap — Selesaikan Pembayaran</h1>
              <p className="text-sm text-slate-500 mb-1">
                Pilih metode pembayaran di modal Midtrans Snap yang muncul.
              </p>
              <p className="text-xs text-slate-400">
                Didukung: QRIS & ShopeePay
              </p>
            </div>

            {/* Snap embed container */}
            {snapStatus === "loading" && (
              <div className="glass-card p-8 text-center">
                <Loader2 className="h-8 w-8 text-brand-500 animate-spin mx-auto mb-3" />
                <p className="text-sm text-slate-600">Memuat Midtrans Snap...</p>
              </div>
            )}

            {snapStatus === "error" && (
              <div className="glass-card p-6 text-center">
                <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3" />
                <p className="text-sm text-red-700 mb-4">Gagal memuat Midtrans Snap JS.</p>
                <button onClick={handleDemoPayment} disabled={loading} className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin inline mr-2" /> : null}
                  Simulasikan Pembayaran Sukses
                </button>
              </div>
            )}

            <div id="snap-container" ref={snapContainerRef} className="w-full min-h-[400px]" />

            {/* Fallback: demo button */}
            <div className="glass-card p-6 text-center">
              <p className="text-xs text-slate-500 mb-3">
                🧪 Mode Demo: Snap modal akan muncul otomatis. Jika tidak, gunakan tombol di bawah.
              </p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setStep("form")} className="px-4 py-2 rounded-xl border-2 border-brand-100 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                  ← Kembali
                </button>
                <button onClick={handleDemoPayment} disabled={loading} className="gradient-btn px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  Simulasikan Sukses
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ═══ FORM ═══ */}
        {step === "form" && (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Checkout — Midtrans</h1>
                <p className="text-sm text-slate-500 mt-1">Lengkapi data — pembayaran diproses oleh Midtrans</p>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />{error}
                  <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-600">✕</button>
                </div>
              )}

              <div className="glass-card p-6 space-y-4">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2"><User className="h-4 w-4 text-brand-500" /> Data Pembeli</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-600 mb-1 block">Nama Lengkap</label>
                    <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Nama kamu" className="w-full px-3 py-2.5 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 mb-1 block">Email</label>
                    <input type="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} placeholder="email@domain.com" className="w-full px-3 py-2.5 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><Lock className="h-4 w-4 text-brand-500" /> Metode Pembayaran — Midtrans</h3>
                <p className="text-xs text-slate-400 mb-3">Pilih di modal Snap nanti. Semua metode tersedia.</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {MIDTRANS_PAYMENT_METHODS.map((pm) => {
                    const Icon = iconMap[pm.id] || QrCode;
                    return (
                      <div key={pm.id} className={`p-3 rounded-xl border border-brand-100/50 bg-white text-center`}>
                        <div className={`h-8 w-8 rounded-lg ${pm.bg} flex items-center justify-center mx-auto mb-1.5`}>
                          <Icon className={`h-4 w-4 ${pm.color}`} />
                        </div>
                        <span className="text-xs font-medium text-slate-700">{pm.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-brand-100/30 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 flex-shrink-0" />
                Pembayaran diproses oleh <strong>Midtrans</strong> — PCI-DSS compliant, ISO 27001 certified
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="glass-card p-6 sticky top-24 space-y-4">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Shield className="h-4 w-4 text-brand-500" /> Ringkasan Order</h3>
                <div className="p-4 rounded-xl bg-gradient-to-br from-brand-50 to-accent-50 border border-brand-100/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="h-4 w-4 text-brand-500" />
                    <span className="text-sm font-bold text-brand-800">{plan.name}</span>
                    {plan.discountLabel && <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">{plan.discountLabel}</span>}
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>✓ Unlimited AI Tutor</li><li>✓ Unlimited Quiz & Flashcard</li><li>✓ Premium AI model</li><li>✓ Advanced analytics</li><li>✓ Study planner AI</li>
                  </ul>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>{formatRupiah(tax.subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">PPN 11%</span><span>{formatRupiah(tax.ppnAmount)}</span></div>
                  <hr className="border-brand-100" />
                  <div className="flex justify-between font-bold text-base"><span className="text-slate-800">Total</span><span className="text-brand-700">{formatRupiah(tax.total)}</span></div>
                </div>
                <button onClick={handlePay} disabled={loading} className="w-full gradient-btn py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Membuat Transaksi...</> : `Bayar via Midtrans ${formatRupiah(tax.total)}`}
                </button>
                <p className="text-[10px] text-slate-400 text-center">Midtrans Snap akan terbuka untuk menyelesaikan pembayaran.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
