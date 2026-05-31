import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Sparkles, LogIn } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isTransparent = location.pathname === "/" && !scrolled;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent
          ? "bg-transparent"
          : "glass border-b border-brand-100/30"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-md shadow-brand-200 group-hover:shadow-lg transition-shadow">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-900">
              learningwith<span className="text-brand-600">me.ai</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Home</Link>
            <Link to="/pricing" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Pricing</Link>
            <button onClick={() => navigate("/dashboard")} className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Dashboard</button>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button onClick={() => navigate("/login")} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 hover:text-brand-600 transition-colors">
              <LogIn className="h-4 w-4" /> Sign In
            </button>
            <button onClick={() => navigate("/register")} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold">
              Mulai Gratis
            </button>
          </div>

          <button onClick={() => setOpen(!open)} className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden glass border-t border-brand-100/30 animate-in">
          <div className="px-4 py-3 space-y-1">
            <Link to="/" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-600" onClick={() => setOpen(false)}>Home</Link>
            <Link to="/pricing" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-600" onClick={() => setOpen(false)}>Pricing</Link>
            <button onClick={() => { navigate("/dashboard"); setOpen(false); }} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-600">Dashboard</button>
            <hr className="my-2 border-brand-100" />
            <button onClick={() => { navigate("/login"); setOpen(false); }} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-600">Sign In</button>
            <button onClick={() => { navigate("/register"); setOpen(false); }} className="block w-full mt-1 gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold text-center">Mulai Gratis</button>
          </div>
        </div>
      )}
    </nav>
  );
}
