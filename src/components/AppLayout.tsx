import { ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X, Sparkles, Bell, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useDevice } from "../hooks/useDevice";
import Sidebar from "./Sidebar";

export default function AppLayout({ children }: { children: ReactNode }) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const device = useDevice();
  const showSidebar = !device.isMobile && !device.isTablet;

  return (
    <div className="flex h-screen bg-surface">
      {showSidebar && <Sidebar />}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-brand-100/50">
          <button onClick={() => navigate("/")} className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-base">learningwith<span className="text-brand-600">me.ai</span></span>
          </button>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg"><Search className="h-5 w-5" /></button>
            <button className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg relative"><Bell className="h-5 w-5" /><span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full" /></button>
            <button onClick={() => setMobileMenu(!mobileMenu)} className="p-2 text-slate-700 hover:bg-slate-50 rounded-lg">
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        <header className="hidden lg:flex items-center justify-between px-8 h-16 bg-white border-b border-brand-100/50">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input type="text" placeholder="Search..." className="pl-10 pr-4 py-2 w-80 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent transition-all" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors">
              <Bell className="h-5 w-5" /><span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <button onClick={() => { logout(); navigate("/"); }} className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center text-white font-semibold text-sm hover:shadow-md transition-shadow" title={user?.fullName || "User"}>
              {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
