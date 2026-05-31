import { useState } from "react";
import AppLayout from "../components/AppLayout";
import {
  BarChart3,
  TrendingUp,
  Flame,
  Target,
  Clock,
  Brain,
  Trophy,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";

const weeklyData = [
  { day: "Sen", minutes: 120, quizzes: 3 },
  { day: "Sel", minutes: 95, quizzes: 2 },
  { day: "Rab", minutes: 145, quizzes: 4 },
  { day: "Kam", minutes: 80, quizzes: 2 },
  { day: "Jum", minutes: 110, quizzes: 3 },
  { day: "Sab", minutes: 60, quizzes: 1 },
  { day: "Min", minutes: 45, quizzes: 1 },
];

const subjectData = [
  { subject: "Fisika", mastery: 78, time: 320 },
  { subject: "Matematika", mastery: 85, time: 400 },
  { subject: "Biologi", mastery: 90, time: 280 },
  { subject: "Kimia", mastery: 65, time: 240 },
  { subject: "Sejarah", mastery: 72, time: 180 },
];

const pieData = [
  { name: "AI Tutor", value: 35, color: "#d946ef" },
  { name: "Quiz", value: 25, color: "#f97316" },
  { name: "Flashcards", value: 20, color: "#8b5cf6" },
  { name: "Summary", value: 12, color: "#10b981" },
  { name: "Documents", value: 8, color: "#f43f5e" },
];

const radarData = [
  { subject: "Fisika", score: 78, fullMark: 100 },
  { subject: "Matematika", score: 85, fullMark: 100 },
  { subject: "Biologi", score: 90, fullMark: 100 },
  { subject: "Kimia", score: 65, fullMark: 100 },
  { subject: "Sejarah", score: 72, fullMark: 100 },
];

const achievements = [
  {
    icon: Flame,
    title: "7-Day Streak",
    desc: "Belajar 7 hari berturut-turut",
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  {
    icon: Brain,
    title: "Quiz Master",
    desc: "Menyelesaikan 50+ quiz",
    color: "text-accent-500",
    bg: "bg-accent-50",
  },
  {
    icon: Target,
    title: "Sharp Shooter",
    desc: "Score rata-rata >85%",
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
];

export default function Analytics() {
  const [period, setPeriod] = useState("week");

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Progress Analytics
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Pantau perkembangan belajarmu
            </p>
          </div>
          <div className="flex bg-slate-100 rounded-xl p-1">
            {["week", "month", "year"].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                  period === p
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {p === "week" ? "Minggu" : p === "month" ? "Bulan" : "Tahun"}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Clock, value: "18.5", label: "Jam Belajar", sub: "+2.3 dari minggu lalu", color: "text-cyan-500", bg: "bg-cyan-50" },
            { icon: Brain, value: "85%", label: "Avg Quiz Score", sub: "+5% improvement", color: "text-accent-500", bg: "bg-accent-50" },
            { icon: Flame, value: "7", label: "Day Streak", sub: "Best: 14 hari", color: "text-orange-500", bg: "bg-orange-50" },
            { icon: Target, value: "82%", label: "Mastery", sub: "4 dari 5 mapel >70%", color: "text-emerald-500", bg: "bg-emerald-50" },
          ].map((kpi) => (
            <div key={kpi.label} className="glass-card p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className={`h-9 w-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                  <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
                </div>
                <span className="text-xs text-slate-500">{kpi.label}</span>
              </div>
              <div className="text-2xl font-bold text-slate-900">{kpi.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Study Time Chart */}
          <div className="glass-card p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-500" />
              Waktu Belajar
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id="colorTime" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e6ef5" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#1e6ef5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} unit=" mnt" />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}
                    labelStyle={{ fontWeight: 600 }}
                  />
                  <Area type="monotone" dataKey="minutes" stroke="#1e6ef5" strokeWidth={2} fill="url(#colorTime)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Subject Mastery Radar */}
          <div className="glass-card p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-500" />
              Mastery per Mapel
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#f1f5f9" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                  <Radar name="Mastery" dataKey="score" stroke="#1e6ef5" fill="#1e6ef5" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Subject Bar Chart */}
          <div className="glass-card p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-brand-500" />
              Mastery & Waktu per Mapel
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectData} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }}
                    labelStyle={{ fontWeight: 600 }}
                  />
                  <Bar dataKey="mastery" fill="#1e6ef5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Feature Usage Pie */}
          <div className="glass-card p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-accent-500" />
              Penggunaan Fitur
            </h3>
            <div className="flex items-center gap-4">
              <div className="h-52 w-52 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 flex-1">
                {pieData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-slate-600">{item.name}</span>
                    <span className="text-sm font-semibold text-slate-800 ml-auto">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="glass-card p-6">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            Achievements
          </h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {achievements.map((a) => (
              <div key={a.title} className={`${a.bg} rounded-xl p-4 flex items-center gap-3`}>
                <a.icon className={`h-6 w-6 ${a.color}`} />
                <div>
                  <div className="text-sm font-semibold text-slate-800">{a.title}</div>
                  <div className="text-xs text-slate-500">{a.desc}</div>
                </div>
              </div>
            ))}
            <div className="rounded-xl p-4 border-2 border-dashed border-slate-200 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl mb-1">🔒</div>
                <p className="text-xs text-slate-400">More coming soon</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
