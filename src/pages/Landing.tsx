import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import PremiumHero from "../components/PremiumHero";
import {
  Sparkles,
  MessageCircle,
  FileText,
  Brain,
  Layers,
  Upload,
  Calendar,
  CheckCircle2,
  Star,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: MessageCircle,
    color: "text-accent-500",
    bg: "bg-accent-50",
    title: "AI Tutor Chat",
    desc: "Tanya materi apapun dan dapatkan penjelasan step-by-step dari AI tutor yang sabar 24/7.",
  },
  {
    icon: FileText,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
    title: "AI Summary",
    desc: "Ubah buku & PDF panjang menjadi rangkuman singkat. Mode Quick Summary, Exam Notes, dan Bullet Points.",
  },
  {
    icon: Brain,
    color: "text-orange-500",
    bg: "bg-orange-50",
    title: "Quiz Generator",
    desc: "Generate latihan soal otomatis dengan auto-grading. Pilihan ganda, essay, dan true/false.",
  },
  {
    icon: Layers,
    color: "text-violet-500",
    bg: "bg-violet-50",
    title: "Flashcard AI",
    desc: "Flashcard otomatis dari materi + spaced repetition untuk retensi maksimal.",
  },
  {
    icon: Upload,
    color: "text-rose-500",
    bg: "bg-rose-50",
    title: "Document AI",
    desc: "Upload PDF, DOCX, PPTX lalu chat dengan dokumen. AI akan rangkum dan jawab pertanyaan.",
  },
  {
    icon: Calendar,
    color: "text-cyan-500",
    bg: "bg-cyan-50",
    title: "Study Planner",
    desc: "AI buatkan jadwal belajar personal berdasarkan target ujian dan waktu yang kamu punya.",
  },
];

const testimonials = [
  {
    name: "Andi Pratama",
    role: "SMA Kelas 12",
    text: "learningwithme.ai bantu banget buat persiapan UTBK. Fitur AI tutornya kaya punya guru privat 24 jam!",
    rating: 5,
  },
  {
    name: "Sinta Dewi",
    role: "Mahasiswi UI",
    text: "Rangkuman otomatis dari PDF kuliah jadi lifesaver banget. Waktu belajar jadi jauh lebih efisien.",
    rating: 5,
  },
  {
    name: "Budi Santoso",
    role: "Guru Fisika",
    text: "Saya pakai learningwithme.ai untuk bikin soal latihan buat murid. Cepet dan variasinya banyak!",
    rating: 4,
  },
];

const pricingPlans = [
  {
    name: "Free",
    price: "Rp0",
    period: "/bulan",
    desc: "Untuk memulai belajar dengan AI",
    features: [
      "10 AI chat/hari",
      "3 ringkasan/bulan",
      "5 quiz/bulan",
      "20 flashcard",
      "Upload 2 dokumen",
    ],
    cta: "Mulai Gratis",
    popular: false,
  },
  {
    name: "Pro",
    price: "Rp69.000",
    period: "/bulan",
    desc: "Untuk pelajar serius",
    features: [
      "Unlimited AI chat",
      "Unlimited ringkasan",
      "Unlimited quiz",
      "Unlimited flashcard",
      "Unlimited upload",
      "Study planner AI",
      "Progress analytics",
      "Priority support",
    ],
    cta: "Upgrade Pro",
    popular: true,
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <PremiumHero />

      {/* Features */}
      <section className="py-20 md:py-28 bg-white" id="features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Semua yang Kamu Butuhkan
              <br />
              untuk{" "}
              <span className="gradient-text">Belajar Lebih Efektif</span>
            </h2>
            <p className="mt-4 text-slate-500 max-w-xl mx-auto">
              Dari AI tutor hingga study planner — semua tools dalam satu
              platform.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass-card p-6 card-hover cursor-pointer"
                onClick={() => navigate("/dashboard")}
              >
                <div
                  className={`h-12 w-12 rounded-xl ${feat.bg} flex items-center justify-center mb-4`}
                >
                  <feat.icon className={`h-6 w-6 ${feat.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {feat.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {feat.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-28 bg-gradient-to-b from-surface to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Cara Kerja <span className="gradient-text">learningwithme.ai</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "1",
                title: "Pilih atau Upload Materi",
                desc: "Pilih mata pelajaran atau upload dokumen (PDF, DOCX, PPTX) yang ingin dipelajari.",
              },
              {
                step: "2",
                title: "AI Memproses & Menjelaskan",
                desc: "AI menganalisis materi, membuat rangkuman, dan siap menjawab pertanyaanmu.",
              },
              {
                step: "3",
                title: "Latihan & Evaluasi",
                desc: "Generate quiz dan flashcard untuk menguji pemahaman. Progress tersimpan otomatis.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.15 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-2xl font-bold mx-auto mb-5 shadow-lg shadow-brand-200">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Dipercaya Ribuan{" "}
              <span className="gradient-text">Pelajar Indonesia</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass-card p-6"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star
                      key={j}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-600 italic mb-4 leading-relaxed">
                  "{t.text}"
                </p>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 md:py-28 bg-gradient-to-b from-surface to-white" id="pricing">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Harga <span className="gradient-text">Sederhana</span>
            </h2>
            <p className="mt-4 text-slate-500">
              Mulai gratis, upgrade saat kamu butuh lebih.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {pricingPlans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.2 }}
                viewport={{ once: true }}
                className={`relative rounded-2xl p-8 ${
                  plan.popular
                    ? "bg-gradient-to-b from-brand-50 to-white border-2 border-brand-300 shadow-xl shadow-brand-100"
                    : "bg-white border border-brand-100/50 shadow-sm"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-brand-500 to-brand-700 text-white text-xs font-semibold rounded-full">
                    PALING POPULER
                  </div>
                )}
                <h3 className="text-xl font-bold text-slate-900">
                  {plan.name}
                </h3>
                <p className="text-sm text-slate-500 mt-1">{plan.desc}</p>
                <div className="mt-5 mb-6">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {plan.price}
                  </span>
                  <span className="text-slate-500 ml-1">{plan.period}</span>
                </div>
                <button
                  onClick={() => navigate("/register")}
                  className={`w-full py-3 rounded-xl text-sm font-semibold transition-all ${
                    plan.popular
                      ? "gradient-btn"
                      : "border-2 border-brand-200 text-brand-700 hover:bg-brand-50"
                  }`}
                >
                  {plan.cta}
                </button>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 text-sm text-slate-600"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-brand-600 via-brand-700 to-accent-700 rounded-3xl p-10 md:p-16 shadow-2xl shadow-brand-200/50"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Siap Belajar Lebih Cerdas?
            </h2>
            <p className="text-brand-100 text-lg mb-8 max-w-md mx-auto">
              Bergabung dengan 50,000+ pelajar Indonesia yang sudah belajar
              dengan AI.
            </p>
            <button
              onClick={() => navigate("/register")}
              className="px-8 py-4 bg-white text-brand-700 rounded-2xl text-base font-bold hover:shadow-xl transition-all flex items-center gap-2 mx-auto"
            >
              Mulai Gratis Sekarang
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-lg text-white">
                  Belajar<span className="text-brand-400">AI</span>
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                AI Study Companion untuk pelajar Indonesia. Belajar lebih cepat,
                lebih cerdas, lebih personal.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-3">Fitur</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>AI Tutor Chat</li>
                <li>AI Summary</li>
                <li>Quiz Generator</li>
                <li>Flashcard AI</li>
                <li>Document AI</li>
                <li>Study Planner</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-3">Perusahaan</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>Tentang Kami</li>
                <li>Blog</li>
                <li>Karir</li>
                <li>Kontak</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
                <li>Cookie Policy</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
            © 2026 learningwithme.ai. All rights reserved.
            Students.
          </div>
        </div>
      </footer>
    </div>
  );
}
