import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Zap } from "lucide-react";

const rotatingWords = ["Cepat", "Fokus", "Personal", "Adaptif", "Futuristik", "Cerdas"];

export default function PremiumHero() {
  const navigate = useNavigate();
  const [wordIdx, setWordIdx] = useState(0);

  const particles = Array.from({ length: 25 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 5,
    duration: Math.random() * 8 + 6,
  }));

  useEffect(() => {
    const interval = setInterval(() => setWordIdx((i) => (i + 1) % rotatingWords.length), 2000);
    return () => clearInterval(interval);
  }, []);



  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-aurora">
      {/* Particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${p.x}%`, top: `${p.y}%`,
            width: `${p.size}px`, height: `${p.size}px`,
            background: p.size > 2 ? "rgba(30,110,245,0.3)" : "rgba(217,70,239,0.2)",
            animation: `float ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        />
      ))}

      {/* Neural grid lines (decorative) */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-brand-900" />
          </pattern>
          <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.8" fill="currentColor" className="text-brand-400" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100/70 backdrop-blur-sm border border-brand-200/60 text-sm font-medium text-brand-700 mb-8"
        >
          <Sparkles className="h-4 w-4" />
          Platform AI Learning Generasi Baru
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-slate-900 leading-[1.05] max-w-5xl mx-auto"
        >
          Belajar Lebih{" "}
          <span className="relative inline-block">
            <span className="gradient-text">{rotatingWords[wordIdx]}</span>
            <span className="absolute -bottom-2 left-0 right-0 h-[3px] bg-gradient-to-r from-brand-400 to-accent-400 rounded-full" />
          </span>
          <br />
          dengan AI Pribadi
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed"
        >
          Platform pembelajaran AI yang menjelaskan, merangkum, dan melatih pemahamanmu{" "}
          <strong className="text-slate-700">secara personal, adaptif, dan interaktif</strong>.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <button
            onClick={() => navigate("/register")}
            className="gradient-btn shine magnetic px-8 py-4 rounded-2xl text-base font-semibold flex items-center gap-2 glow-pulse"
          >
            <Zap className="h-5 w-5" />
            Mulai Belajar Gratis
            <ArrowRight className="h-5 w-5" />
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-8 py-4 rounded-2xl text-base font-semibold border-2 border-brand-200/60 text-brand-700 hover:bg-brand-50/50 backdrop-blur-sm transition-all magnetic"
          >
            Lihat Demo AI
          </button>
        </motion.div>

        {/* Trust */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400"
        >
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            99.9% Uptime
          </span>
          <span className="hidden sm:block text-slate-300">|</span>
          <span>50K+ Pelajar Aktif</span>
          <span className="hidden sm:block text-slate-300">|</span>
          <span>4.8/5 Rating</span>
          <span className="hidden sm:block text-slate-300">|</span>
          <span>🇮🇩 Dibuat untuk Indonesia</span>
        </motion.div>

        {/* Feature preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
        >
          {[
            { label: "AI Tutor 24/7", desc: "Jelaskan konsep apapun" },
            { label: "Rangkuman Instan", desc: "Dari PDF & catatan" },
            { label: "Quiz + Flashcard", desc: "Generate otomatis AI" },
            { label: "Adaptive Learning", desc: "Personal ke kamu" },
          ].map((feat) => (
            <div
              key={feat.label}
              className="glass-premium rounded-2xl p-4 text-center card-tilt cursor-default"
            >
              <p className="text-sm font-bold text-slate-800">{feat.label}</p>
              <p className="text-xs text-slate-400 mt-1">{feat.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
