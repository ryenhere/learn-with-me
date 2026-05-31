import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { generateQuiz } from "../services/mistral";
import {
  Brain,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  Clock,
  Target,
  AlertCircle,
  Loader2,
} from "lucide-react";

interface QuizQuestion {
  question: string;
  type: "multiple" | "truefalse";
  options: string[];
  correct: number;
  explanation: string;
}

const difficultyLabels: Record<string, string> = { mudah: "Mudah", menengah: "Menengah", sulit: "Sulit" };

export default function Quiz() {
  const [stage, setStage] = useState<"setup" | "generating" | "playing" | "result">("setup");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("menengah");
  const [questionCount, setQuestionCount] = useState(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    if (!topic.trim()) {
      setError("Silakan masukkan topik terlebih dahulu.");
      return;
    }
    setError("");
    setStage("generating");

    try {
      const data = await generateQuiz(topic.trim(), difficulty, questionCount);
      setQuestions(data);
      setStage("playing");
      setCurrentQ(0);
      setAnswers({});
      setShowExplanation(false);
    } catch (err: any) {
      setError(err.message || "Gagal generate quiz. Coba lagi.");
      setStage("setup");
    }
  };

  const handleAnswer = (optionIdx: number) => {
    if (answers[currentQ] !== undefined) return;
    setAnswers({ ...answers, [currentQ]: optionIdx });
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setShowExplanation(false);
    } else {
      setStage("result");
    }
  };

  const score = Object.entries(answers).filter(
    ([idx, ans]) => questions[Number(idx)]?.correct === ans
  ).length;
  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  if (stage === "setup") {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto animate-in space-y-6">
          <div className="text-center">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-200">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Quiz Generator</h1>
            <p className="text-slate-500 mt-1">Generate latihan soal otomatis dengan AI</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
              <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-600">✕</button>
            </div>
          )}

          <div className="glass-card p-6 space-y-5">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">Topik / Mata Pelajaran</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Contoh: Hukum Newton, Trigonometri, Fotosintesis..."
                className="w-full px-4 py-3 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">Tingkat Kesulitan</label>
              <div className="grid grid-cols-3 gap-2">
                {["mudah", "menengah", "sulit"].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`py-2.5 rounded-xl text-sm font-medium capitalize transition-all ${
                      difficulty === d
                        ? "bg-brand-50 text-brand-700 border-2 border-brand-300"
                        : "bg-slate-50 text-slate-600 border-2 border-transparent hover:bg-slate-100"
                    }`}
                  >
                    {difficultyLabels[d]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">Jumlah Soal: {questionCount}</label>
              <input type="range" min={3} max={10} value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} className="w-full accent-brand-500" />
              <div className="flex justify-between text-xs text-slate-400"><span>3</span><span>10</span></div>
            </div>

            <button onClick={handleStart} className="w-full gradient-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4" />
              Generate Quiz with AI
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (stage === "generating") {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto text-center py-20">
          <Loader2 className="h-12 w-12 text-brand-500 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900">Mistral AI sedang membuat soal...</h2>
          <p className="text-slate-500 mt-2">Membuat {questionCount} soal tentang "{topic}"</p>
        </div>
      </AppLayout>
    );
  }

  if (stage === "result") {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto animate-in text-center space-y-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.6 }}>
            {percentage >= 80 ? (
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center mx-auto shadow-xl shadow-emerald-200">
                <Trophy className="h-12 w-12 text-white" />
              </div>
            ) : percentage >= 50 ? (
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto shadow-xl shadow-amber-200">
                <Target className="h-12 w-12 text-white" />
              </div>
            ) : (
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center mx-auto shadow-xl shadow-slate-200">
                <Brain className="h-12 w-12 text-white" />
              </div>
            )}
          </motion.div>

          <h2 className="text-3xl font-bold text-slate-900">Quiz Selesai!</h2>
          <div className="text-5xl font-extrabold gradient-text">{score}/{total}</div>
          <p className="text-slate-500">Skor: {percentage}%</p>

          <div className="flex items-center justify-center gap-3">
            <div className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-medium flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Benar: {score}
            </div>
            <div className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-medium flex items-center gap-1.5">
              <XCircle className="h-4 w-4" /> Salah: {total - score}
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <button onClick={() => { setStage("setup"); setQuestions([]); }} className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
              <RotateCcw className="h-4 w-4" /> Quiz Baru
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const q = questions[currentQ];
  if (!q) return null;

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto animate-in space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Soal {currentQ + 1} dari {questions.length}</span>
          <span className="text-sm text-slate-400 flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {difficultyLabels[difficulty]}
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-500" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
        </div>

        <div className="glass-card p-6 md:p-8">
          <div className="flex items-center gap-2 mb-6">
            <span className="px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-semibold uppercase">
              {q.type === "truefalse" ? "True/False" : "Multiple Choice"}
            </span>
          </div>

          <h3 className="text-lg font-semibold text-slate-900 mb-6 leading-relaxed">{q.question}</h3>

          <div className="space-y-3">
            {q.options.map((opt, i) => {
              const isAnswered = answers[currentQ] !== undefined;
              const isSelected = answers[currentQ] === i;
              const isCorrect = q.correct === i;

              let borderClass = "border-brand-100/50 hover:border-brand-200";
              if (isAnswered) {
                if (isCorrect) borderClass = "border-emerald-300 bg-emerald-50 ring-1 ring-emerald-200";
                else if (isSelected) borderClass = "border-red-300 bg-red-50 ring-1 ring-red-200";
                else borderClass = "border-brand-100/30 opacity-60";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={isAnswered}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${borderClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="h-7 w-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-sm text-slate-700">{opt}</span>
                    {isAnswered && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-500 ml-auto" />}
                    {isAnswered && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-red-500 ml-auto" />}
                  </div>
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {showExplanation && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-5 p-4 rounded-xl bg-brand-50 border border-brand-100/50">
                <p className="text-sm font-semibold text-brand-800 mb-1">💡 Pembahasan:</p>
                <p className="text-sm text-brand-700">{q.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {showExplanation && (
            <button onClick={handleNext} className="mt-5 w-full gradient-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
              {currentQ < questions.length - 1 ? (<><ArrowRight className="h-4 w-4" /> Lanjut</>) : "Lihat Hasil"}
            </button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
