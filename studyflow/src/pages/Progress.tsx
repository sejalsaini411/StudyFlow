import { useState, useMemo } from "react";
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  Target,
  Sparkles,
  Heart,
  Zap,
  BookOpen,
} from "lucide-react";
import {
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
  Legend,
} from "recharts";
import { getData } from "../store";
import { formatDuration, cn } from "../lib/utils";

export default function Progress() {
  const [data] = useState(getData);
  const [timeRange, setTimeRange] = useState<"week" | "month" | "all">("week");

  const filteredSessions = useMemo(() => {
    const now = new Date();
    return data.sessions.filter((s) => {
      if (timeRange === "all") return true;
      const d = new Date(s.startedAt);
      const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
      if (timeRange === "week") return diffDays <= 7;
      if (timeRange === "month") return diffDays <= 30;
      return true;
    });
  }, [data, timeRange]);

  const stats = useMemo(() => {
    const totalMinutes = filteredSessions.reduce((sum, s) => sum + s.duration, 0);
    const totalTasks = data.tasks.length;
    const completedTasks = data.tasks.filter((t) => t.status === "done").length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const totalSessions = filteredSessions.length;
    const avgSession = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;
    return { totalMinutes, totalTasks, completedTasks, completionRate, totalSessions, avgSession };
  }, [filteredSessions, data]);

  const dailyData = useMemo(() => {
    const days = timeRange === "week" ? 7 : timeRange === "month" ? 30 : Math.min(30, Math.max(7, data.sessions.length > 0 ? 30 : 7));
    const result = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString("en-US", { weekday: days <= 7 ? "short" : undefined, month: days > 7 ? "short" : undefined, day: "numeric" });
      const minutes = data.sessions.filter((s) => {
        const sd = new Date(s.startedAt);
        return sd.getDate() === d.getDate() && sd.getMonth() === d.getMonth() && sd.getFullYear() === d.getFullYear();
      }).reduce((sum, s) => sum + s.duration, 0);
      result.push({ name: dateStr || d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), minutes, hours: +(minutes / 60).toFixed(1) });
    }
    return result;
  }, [data, timeRange]);

  const subjectData = useMemo(() => {
    const map = new Map<string, { minutes: number; color: string }>();
    filteredSessions.forEach((s) => {
      const subject = data.subjects.find((sub) => sub.id === s.subjectId);
      const name = subject?.name || "General";
      const existing = map.get(name);
      if (existing) existing.minutes += s.duration;
      else map.set(name, { minutes: s.duration, color: subject?.color || "#B2BEC3" });
    });
    return Array.from(map.entries()).map(([name, { minutes, color }]) => ({ name, minutes, color }));
  }, [filteredSessions, data]);

  const taskSubjectData = useMemo(() => {
    return data.subjects.map((subject) => {
      const subjectTasks = data.tasks.filter((t) => t.subjectId === subject.id);
      const completed = subjectTasks.filter((t) => t.status === "done").length;
      return { name: subject.name, total: subjectTasks.length, completed, pending: subjectTasks.length - completed, color: subject.color };
    });
  }, [data]);

  const pastelChartColors = ["#C8B6FF", "#FFB3C1", "#BDE0FE", "#C7F0CC", "#FFE4C8", "#FFD4A8"];

  const timeRangePills = [
    { key: "week" as const, label: "This Week", emoji: "📅" },
    { key: "month" as const, label: "This Month", emoji: "📆" },
    { key: "all" as const, label: "All Time", emoji: "🌟" },
  ];

  return (
    <div className="space-y-6 relative">
      <div className="absolute -top-4 -right-4 text-3xl opacity-[0.06] animate-float-slow pointer-events-none">📈</div>
      <div className="absolute top-20 -left-8 text-2xl opacity-[0.05] animate-float pointer-events-none">✨</div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary flex items-center gap-2">
            Progress <span className="text-2xl">📈</span>
          </h1>
          <p className="text-sm font-semibold text-text-muted">Track your growth and celebrate wins! 🌟</p>
        </div>
        <div className="flex rounded-2xl bg-white/50 border border-white/60 p-1 shadow-soft">
          {timeRangePills.map((r) => (
            <button key={r.key} onClick={() => setTimeRange(r.key)} className={cn("rounded-xl px-4 py-2 text-sm font-bold transition-all duration-300", timeRange === r.key ? "bg-gradient-to-r from-lavender-300 to-lavender-400 text-white shadow-soft" : "text-text-muted hover:bg-white/50")}>
              {r.emoji} {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: Clock, label: "Study Time", value: formatDuration(stats.totalMinutes), gradient: "from-lavender-300 to-lavender-400", delay: "stagger-1" },
          { icon: CheckCircle2, label: "Completion", value: `${stats.completionRate}%`, gradient: "from-sage-300 to-sage-400", delay: "stagger-2" },
          { icon: BarChart3, label: "Sessions", value: String(stats.totalSessions), gradient: "from-sky-300 to-sky-400", delay: "stagger-3" },
          { icon: TrendingUp, label: "Avg Session", value: formatDuration(stats.avgSession), gradient: "from-blush-300 to-blush-400", delay: "stagger-4" },
        ].map((stat, i) => (
          <div key={i} className={cn("glass-card p-5 animate-fade-in-up", stat.delay)}>
            <div className="flex items-center gap-2 text-sm font-bold text-text-muted">
              <div className={cn("flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br shadow-soft", stat.gradient)}>
                <stat.icon className="h-4 w-4 text-white" />
              </div>
              {stat.label}
            </div>
            <div className="mt-2 text-2xl font-extrabold text-text-primary">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card p-5 animate-fade-in-up stagger-3">
          <h3 className="font-extrabold text-text-primary mb-4 flex items-center gap-2">
            <Zap className="h-4 w-4 text-lavender-400" /> Study Time
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(200, 182, 255, 0.2)" />
                <XAxis tick={{ fontSize: 12, fill: "#636E72" }} axisLine={{ stroke: "rgba(200, 182, 255, 0.2)" }} />
                <YAxis tick={{ fontSize: 12, fill: "#636E72" }} axisLine={{ stroke: "rgba(200, 182, 255, 0.2)" }} label={{ value: "Hours", angle: -90, position: "insideLeft", style: { fill: "#636E72", fontSize: 12 } }} />
                <Tooltip contentStyle={{ borderRadius: 16, border: "1px solid rgba(200, 182, 255, 0.3)", fontSize: 12, background: "rgba(255, 255, 255, 0.9)", backdropFilter: "blur(10px)" }} />
                <Bar dataKey="hours" fill="#C8B6FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 animate-fade-in-up stagger-4">
          <h3 className="font-extrabold text-text-primary mb-4 flex items-center gap-2">
            <Heart className="h-4 w-4 text-blush-400" /> Time by Subject
          </h3>
          <div className="h-64">
            {subjectData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={subjectData} dataKey="minutes" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={50} paddingAngle={4}>
                    {subjectData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={pastelChartColors[index % pastelChartColors.length]} stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => formatDuration(value as number)} contentStyle={{ borderRadius: 16, border: "1px solid rgba(200, 182, 255, 0.3)", fontSize: 12, background: "rgba(255, 255, 255, 0.9)", backdropFilter: "blur(10px)" }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm font-semibold text-text-muted">
                No study sessions in this period. Start focusing! 🌟
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task completion by subject */}
      <div className="glass-card p-5 animate-fade-in-up stagger-5">
        <h3 className="font-extrabold text-text-primary mb-4 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-sky-400" /> Tasks by Subject
        </h3>
        <div className="space-y-3">
          {taskSubjectData.map((subject) => (
            <div key={subject.name}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color }} />
                  <span className="text-sm font-bold text-text-primary">{subject.name}</span>
                </div>
                <span className="text-xs font-bold text-text-muted">{subject.completed}/{subject.total} done</span>
              </div>
              <div className="progress-pastel">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: subject.total > 0 ? `${(subject.completed / subject.total) * 100}%` : "0%", backgroundColor: subject.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Goals progress */}
      {data.goals.length > 0 && (
        <div className="glass-card p-5 animate-fade-in-up stagger-5">
          <h3 className="font-extrabold text-text-primary mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-lavender-400" /> Goals
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.goals.map((goal) => {
              const progress = Math.min(100, Math.round((goal.currentHours / goal.targetHours) * 100));
              const subject = data.subjects.find((s) => s.id === goal.subjectId);
              return (
                <div key={goal.id} className="glass-card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-text-primary">{goal.title}</span>
                    <span className="text-xs font-bold text-text-muted">{Math.round(goal.currentHours)}h / {goal.targetHours}h</span>
                  </div>
                  {subject && <span className="text-[10px] font-bold text-text-muted">{subject.name}</span>}
                  <div className="mt-2 progress-pastel">
                    <div className="h-full rounded-full bg-gradient-to-r from-lavender-300 to-blush-300 transition-all duration-700" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="mt-1 text-right text-xs font-bold text-lavender-500">{progress}%</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Motivation */}
      <div className="glass-card p-5 animate-fade-in-up stagger-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-200 to-blush-200 shadow-soft">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-text-primary">"You're doing amazing! Every minute of study is a step closer to your dreams." 💫</p>
          </div>
          <div className="text-2xl opacity-30 animate-pulse-soft">⭐</div>
        </div>
      </div>
    </div>
  );
}
