import { useState } from "react";
import AppLayout from "../components/AppLayout";
import { generateStudyPlan } from "../services/mistral";
import {
  Calendar,
  Sparkles,
  Clock,
  CheckCircle2,
  Target,
  Flame,
  BookOpen,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface Task {
  title: string;
  time: string;
  subject: string;
  done: boolean;
}

interface DayPlan {
  day: string;
  tasks: Task[];
}

interface Milestone {
  label: string;
  date: string;
  progress: number;
  color: string;
}

const DEMO_PLAN: DayPlan[] = [
  { day: "Senin", tasks: [
    { title: "Fisika: Hukum Newton", time: "08:00 - 09:30", done: true, subject: "Fisika" },
    { title: "Matematika: Trigonometri", time: "10:00 - 11:30", done: true, subject: "Matematika" },
    { title: "Quiz Review", time: "19:00 - 20:00", done: false, subject: "Review" },
  ]},
  { day: "Selasa", tasks: [
    { title: "Biologi: Fotosintesis", time: "08:00 - 09:30", done: true, subject: "Biologi" },
    { title: "Flashcard Session", time: "15:00 - 16:00", done: false, subject: "Review" },
  ]},
  { day: "Rabu", tasks: [
    { title: "Kimia: Reaksi Redoks", time: "08:00 - 10:00", done: false, subject: "Kimia" },
    { title: "AI Tutor Q&A", time: "13:00 - 14:00", done: false, subject: "Review" },
  ]},
  { day: "Kamis", tasks: [
    { title: "Fisika: Listrik Dinamis", time: "09:00 - 10:30", done: false, subject: "Fisika" },
    { title: "Latihan Soal UTBK", time: "14:00 - 16:00", done: false, subject: "UTBK" },
  ]},
  { day: "Jumat", tasks: [
    { title: "Matematika: Integral", time: "08:00 - 10:00", done: false, subject: "Matematika" },
    { title: "Summary Review", time: "15:00 - 16:00", done: false, subject: "Review" },
  ]},
  { day: "Sabtu", tasks: [
    { title: "Full Quiz Simulation", time: "09:00 - 11:00", done: false, subject: "UTBK" },
  ]},
  { day: "Minggu", tasks: [] },
];

const DEMO_MILESTONES: Milestone[] = [
  { label: "UTBK Simulation 1", date: "28 Mei 2026", progress: 60, color: "bg-brand-500" },
  { label: "UTBK Simulation 2", date: "5 Juni 2026", progress: 30, color: "bg-accent-500" },
  { label: "UTBK Exam Day", date: "15 Juni 2026", progress: 15, color: "bg-emerald-500" },
];

export default function Planner() {
  const [plan, setPlan] = useState<DayPlan[]>(DEMO_PLAN);
  const [milestones, setMilestones] = useState<Milestone[]>(DEMO_MILESTONES);
  const [examTarget, setExamTarget] = useState("UTBK");
  const [days, setDays] = useState(7);
  const [weakSubjects, setWeakSubjects] = useState("Fisika, Kimia");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const toggleTask = (dayIdx: number, taskIdx: number) => {
    const newPlan = [...plan];
    newPlan[dayIdx].tasks[taskIdx].done = !newPlan[dayIdx].tasks[taskIdx].done;
    setPlan(newPlan);
  };

  const totalTasks = plan.flatMap((d) => d.tasks).length;
  const doneTasks = plan.flatMap((d) => d.tasks).filter((t) => t.done).length;

  const handleGenerate = async () => {
    if (!examTarget.trim()) {
      setError("Masukkan target ujian.");
      return;
    }
    setError("");
    setGenerating(true);

    try {
      const result = await generateStudyPlan(
        examTarget.trim(),
        days,
        weakSubjects.split(",").map((s) => s.trim()).filter(Boolean)
      );
      setPlan(result.plan.map((d) => ({ ...d, tasks: d.tasks.map((t) => ({ ...t, done: false })) })));
      setMilestones(
        result.milestones.map((m, i) => ({
          ...m,
          color: i === 0 ? "bg-brand-500" : i === 1 ? "bg-accent-500" : "bg-emerald-500",
        }))
      );
    } catch (err: any) {
      setError(err.message || "Gagal generate study plan.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Study Planner</h1>
            <p className="text-sm text-slate-500 mt-1">Jadwal belajar personal — di-generate oleh AI Mistral</p>
          </div>
        </div>

        {/* Generate Controls */}
        <div className="glass-card p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1">
            <label className="text-xs font-medium text-slate-600 mb-1 block">Target Ujian</label>
            <input value={examTarget} onChange={(e) => setExamTarget(e.target.value)} placeholder="UTBK, Ujian Akhir, dll" className="w-full px-3 py-2 rounded-lg border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
          </div>
          <div className="w-16">
            <label className="text-xs font-medium text-slate-600 mb-1 block">Hari</label>
            <input type="number" min={3} max={14} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
          </div>
          <div className="flex-1">
            <label className="text-xs font-medium text-slate-600 mb-1 block">Mapel Lemah (pisah koma)</label>
            <input value={weakSubjects} onChange={(e) => setWeakSubjects(e.target.value)} placeholder="Fisika, Kimia" className="w-full px-3 py-2 rounded-lg border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
          </div>
          <button onClick={handleGenerate} disabled={generating} className="gradient-btn px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 h-10">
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

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Target, value: `${doneTasks}/${totalTasks}`, label: "Task Selesai", color: "text-brand-500", bg: "bg-brand-50" },
            { icon: Clock, value: `${totalTasks * 1.5} jam`, label: "Estimasi Minggu Ini", color: "text-cyan-500", bg: "bg-cyan-50" },
            { icon: Flame, value: "7 Hari", label: "Streak", color: "text-orange-500", bg: "bg-orange-50" },
            { icon: BookOpen, value: `${new Set(plan.flatMap((d) => d.tasks).map((t) => t.subject)).size}`, label: "Mata Pelajaran", color: "text-violet-500", bg: "bg-violet-50" },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900">{stat.value}</div>
                <div className="text-xs text-slate-500">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Weekly Plan */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2 mb-5">
            <Calendar className="h-5 w-5 text-brand-500" /> Minggu Ini — {examTarget}
          </h2>
          <div className="space-y-3">
            {plan.map((day, dayIdx) => (
              <div key={day.day} className={`rounded-xl p-4 transition-all ${day.day === "Minggu" ? "bg-slate-50/50" : "bg-white border border-brand-100/30"}`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 text-center">
                    <div className="text-sm font-semibold text-slate-700">{day.day}</div>
                  </div>
                  <div className="flex-1">
                    {day.tasks.length === 0 ? (
                      <p className="text-sm text-slate-400 italic py-1.5">Hari istirahat 🎉 — recharge!</p>
                    ) : (
                      day.tasks.map((task, taskIdx) => (
                        <div key={taskIdx} onClick={() => toggleTask(dayIdx, taskIdx)} className="flex items-center gap-3 py-1.5 cursor-pointer group">
                          <div className={`h-5 w-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${task.done ? "bg-emerald-500 border-emerald-500" : "border-slate-300 group-hover:border-brand-400"}`}>
                            {task.done && <CheckCircle2 className="h-3.5 w-3.5 text-white" />}
                          </div>
                          <span className={`text-sm flex-1 ${task.done ? "text-slate-400 line-through" : "text-slate-700"}`}>{task.title}</span>
                          <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="h-3 w-3" /> {task.time}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">{task.subject}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Milestones */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2"><Target className="h-5 w-5 text-brand-500" /> Target Ujian</h2>
          <div className="space-y-4">
            {milestones.map((m) => (
              <div key={m.label} className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-slate-700">{m.label}</span>
                    <span className="text-xs text-slate-400">{m.date}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${m.color} transition-all`} style={{ width: `${m.progress}%` }} />
                  </div>
                </div>
                <span className="text-sm font-semibold text-slate-700 w-10 text-right">{m.progress}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
