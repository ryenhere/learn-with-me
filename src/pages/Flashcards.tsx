import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { generateFlashcards } from "../services/mistral";
import {
  Sparkles,
  RotateCcw,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface Card {
  id: number;
  front: string;
  back: string;
  topic: string;
}

const DEMO_CARDS: Card[] = [
  { id: 1, front: "Apa itu Hukum Newton 1?", back: "Hukum Inersia: Benda akan tetap diam atau bergerak lurus beraturan jika resultan gaya = 0 (ΣF = 0).", topic: "Fisika" },
  { id: 2, front: "Rumus Hukum Newton 2", back: "F = m × a\n\nF = Gaya (Newton)\nm = Massa (kg)\na = Percepatan (m/s²)", topic: "Fisika" },
  { id: 3, front: "Apa itu Fotosintesis?", back: "Proses pembuatan makanan oleh tumbuhan hijau menggunakan energi cahaya matahari.\n6CO₂ + 6H₂O + cahaya → C₆H₁₂O₆ + 6O₂", topic: "Biologi" },
  { id: 4, front: "Di mana reaksi terang terjadi?", back: "Di membran tilakoid pada kloroplas. Menghasilkan ATP, NADPH, dan O₂.", topic: "Biologi" },
  { id: 5, front: "Nilai sin 30°", back: "sin 30° = 0.5 = 1/2\n\nNilai trigonometri sudut istimewa.", topic: "Matematika" },
];

export default function Flashcards() {
  const [cards, setCards] = useState<Card[]>(DEMO_CARDS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<number[]>([]);
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(6);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const handleNext = () => {
    setFlipped(false);
    if (currentIdx < cards.length - 1) setCurrentIdx(currentIdx + 1);
  };
  const handlePrev = () => {
    setFlipped(false);
    if (currentIdx > 0) setCurrentIdx(currentIdx - 1);
  };

  const handleMastered = () => {
    if (!mastered.includes(currentIdx)) setMastered([...mastered, currentIdx]);
    handleNext();
  };

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIdx(0);
    setFlipped(false);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Masukkan topik terlebih dahulu.");
      return;
    }
    setError("");
    setGenerating(true);
    try {
      const data = await generateFlashcards(topic.trim(), count);
      const newCards: Card[] = data.map((c, i) => ({ id: i + 1, ...c }));
      setCards(newCards);
      setCurrentIdx(0);
      setFlipped(false);
      setMastered([]);
    } catch (err: any) {
      setError(err.message || "Gagal generate flashcards.");
    } finally {
      setGenerating(false);
    }
  };

  const handleReset = () => {
    setCards(DEMO_CARDS);
    setCurrentIdx(0);
    setFlipped(false);
    setMastered([]);
    setTopic("");
  };

  if (cards.length === 0) return null;
  const current = cards[currentIdx];
  if (!current) return null;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Flashcard AI</h1>
            <p className="text-sm text-slate-500 mt-1">{cards.length} kartu • {mastered.length} dikuasai</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleShuffle} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors" title="Acak">
              <Shuffle className="h-4 w-4" />
            </button>
            <button onClick={handleReset} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors" title="Reset">
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Generate section */}
        <div className="glass-card p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1">
            <label className="text-xs font-medium text-slate-600 mb-1 block">Generate Flashcard Baru</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topik (contoh: Hukum Newton, Biologi Sel...)"
              className="w-full px-3 py-2 rounded-lg border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <div className="w-20">
            <label className="text-xs font-medium text-slate-600 mb-1 block">Jumlah</label>
            <input type="number" min={3} max={15} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="gradient-btn px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 h-10"
          >
            {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {generating ? "..." : "Generate AI"}
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
            <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {/* Progress */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all" style={{ width: `${((currentIdx + 1) / cards.length) * 100}%` }} />
          </div>
          <span className="text-xs text-slate-500 font-medium">{currentIdx + 1}/{cards.length}</span>
        </div>

        {/* Card */}
        <div className="perspective-[1000px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              onClick={() => setFlipped(!flipped)}
              className="relative h-72 md:h-80 cursor-pointer"
            >
              {/* Front */}
              <div
                className={`absolute inset-0 rounded-3xl p-8 flex flex-col items-center justify-center text-center transition-all duration-400 ${
                  flipped ? "opacity-0 pointer-events-none" : "opacity-100"
                } bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-600 text-white shadow-xl shadow-violet-200 hover:shadow-2xl`}
              >
                <div className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-white/20 text-xs font-medium backdrop-blur-sm">{current.topic}</div>
                <Lightbulb className="h-8 w-8 mb-4 opacity-80" />
                <p className="text-xl font-semibold leading-relaxed">{current.front}</p>
                <p className="text-xs text-white/60 mt-4">Klik untuk lihat jawaban</p>
              </div>

              {/* Back */}
              <div
                className={`absolute inset-0 rounded-3xl p-8 flex flex-col items-center justify-center text-center transition-all duration-400 ${
                  flipped ? "opacity-100" : "opacity-0 pointer-events-none"
                } bg-white border-2 border-violet-200 shadow-xl`}
              >
                <div className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-violet-50 text-xs font-medium text-violet-700">{current.topic}</div>
                <p className="text-lg text-slate-800 leading-relaxed whitespace-pre-line">{current.back}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <button onClick={handlePrev} disabled={currentIdx === 0} className="h-12 w-12 rounded-full bg-white border border-brand-100/50 shadow-sm flex items-center justify-center disabled:opacity-30 hover:bg-slate-50">
            <ChevronLeft className="h-5 w-5 text-slate-600" />
          </button>

          <button
            onClick={() => setMastered(mastered.filter((m) => m !== currentIdx))}
            className={`h-12 px-5 rounded-full border-2 shadow-sm flex items-center gap-2 font-medium text-sm transition-all ${
              mastered.includes(currentIdx) ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-red-200 bg-white text-red-600 hover:bg-red-50"
            }`}
          >
            <XCircle className="h-5 w-5" /> Belum
          </button>

          <button onClick={handleMastered} className="h-12 px-5 rounded-full border-2 border-emerald-200 bg-white text-emerald-600 hover:bg-emerald-50 shadow-sm flex items-center gap-2 font-medium text-sm transition-all">
            <CheckCircle2 className="h-5 w-5" /> Kuasai
          </button>

          <button onClick={handleNext} disabled={currentIdx === cards.length - 1} className="h-12 w-12 rounded-full bg-white border border-brand-100/50 shadow-sm flex items-center justify-center disabled:opacity-30 hover:bg-slate-50">
            <ChevronRight className="h-5 w-5 text-slate-600" />
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
