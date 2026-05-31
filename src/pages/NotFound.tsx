import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <div className="text-center max-w-md">
        <div className="h-20 w-20 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl font-bold text-slate-300">404</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Halaman Tidak Ditemukan</h1>
        <p className="text-slate-500 mb-8">
          Halaman yang kamu cari tidak tersedia atau telah dipindahkan.
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => navigate(-1)} className="px-5 py-2.5 rounded-xl border-2 border-brand-100 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </button>
          <button onClick={() => navigate("/")} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
            <Home className="h-4 w-4" /> Home
          </button>
        </div>
      </div>
    </div>
  );
}
