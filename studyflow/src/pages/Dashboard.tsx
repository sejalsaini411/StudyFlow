import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertCircle,
  ArrowRight,
  Plus,
  Target,
  CalendarDays,
  Sparkles,
  Heart,
} from "lucide-react";
import { getData } from "../store";
import { formatDuration, cn } from "../lib/utils";
import type { Task } from "../types";

function Greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return { text: "Good morning, sunshine! ☀️", color: "text-sky-500" };
  if (hour < 17) return { text: "Good afternoon! 🌸", color: "text-lavender-500" };
  return { text: "Good evening, star! 🌙", color: "text-blush-500" };
}

function StatCard({
  title,
  value,
  icon: Icon,
  gradient,
  trend,
  delay,
}: {
  title: string;
  value: string;
  icon: typeof BookOpen;
  gradient: string;
  trend?: string;
  delay: string;
}) {
  return (
    <div className={cn(
      "glass-card-hover p-5 animate-fade-in-up",
      delay
    )}>
      <div className="flex items-center gap-3">
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl shadow-soft", gradient)}>
          <Icon className="h-5 w-5 text-white drop-shadow-sm" />
        </div>
        <div>
          <div className="text-2xl font-extrabold text-text-primary">{value}</div>
          <div className="text-xs font-semibold text-text-muted">{title}</div>
        </div>
      </div>
      {trend && (
        <div className="mt-3 text-[11px] font-bold text-sage-500 flex items-center gap-1">
          <Sparkles className="h-3 w-3" /> {trend}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [data] = useState(getData);
  const greeting = Greeting();

  const stats = useMemo(() => {
    const totalSubjects = data.subjects.length;
    const totalTasks = data.tasks.length;
    const completedTasks = data.tasks.filter((t) => t.status === "done").length;
    const totalStudyMinutes = data.sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    return { totalSubjects, totalTasks, completedTasks, totalStudyMinutes, completionRate };
  }, [data]);

  const upcomingTasks = useMemo(() => {
    return data.tasks
      .filter((t) => t.status !== "done")
      .sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      })
      .slice(0, 5);
  }, [data]);

  const recentSessions = useMemo(() => {
    return [...data.sessions]
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
      .slice(0, 5);
  }, [data]);

  const getSubject = (id: string | null) => data.subjects.find((s) => s.id === id);
  const getPriorityColor = (p: Task["priority"]) => {
    if (p === "high") return "bg-blush-400";
    if (p === "medium") return "bg-warm-400";
    return "bg-sky-400";
  };

  const quotes = [
    "You are capable of amazing things. 🌟",
    "Small steps every day lead to big dreams. 💫",
    "Believe in yourself and all that you are. ✨",
    "Your future is created by what you do today. 🌸",
  ];
  const quote = quotes[Math.floor(Math.random() * quotes.length)];

  return (
    <div className="space-y-6">
      {/* Hero header */}
      <div className="hero-panel animate-fade-in-up">
        <div className="absolute -top-8 -right-8 h-28 w-28 rounded-full bg-white/50 blur-3xl" />
        <div className="absolute bottom-0 left-10 h-24 w-24 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="text-2xl">{greeting.text.includes("morning") ? "☀️" : greeting.text.includes("afternoon") ? "🌸" : "🌙"}</span>
              <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">
                {greeting.text}
              </h1>
            </div>
            <p className="text-sm font-semibold text-text-muted">
              Your calm study dashboard is ready for a focused day ✨
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="chip-pastel bg-lavender-100/80 text-lavender-700">🔥 7 day streak</div>
            <div className="chip-pastel bg-sky-100/80 text-sky-700">📚 3 deep sessions</div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Subjects"
          value={String(stats.totalSubjects)}
          icon={BookOpen}
          gradient="bg-gradient-to-br from-sky-300 to-sky-400"
          trend="Active courses"
          delay="stagger-1"
        />
        <StatCard
          title="Tasks Done"
          value={`${stats.completedTasks}/${stats.totalTasks}`}
          icon={CheckCircle2}
          gradient="bg-gradient-to-br from-sage-300 to-sage-400"
          trend={`${stats.completionRate}% completion ✨`}
          delay="stagger-2"
        />
        <StatCard
          title="Study Time"
          value={formatDuration(stats.totalStudyMinutes)}
          icon={Clock}
          gradient="bg-gradient-to-br from-lavender-300 to-lavender-400"
          trend="Total this week 🌟"
          delay="stagger-3"
        />
        <StatCard
          title="Goals"
          value={String(data.goals.length)}
          icon={Target}
          gradient="bg-gradient-to-br from-blush-300 to-blush-400"
          trend="In progress 💪"
          delay="stagger-4"
        />
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3 animate-fade-in-up stagger-3">
        <Link to="/sessions" className="btn-primary inline-flex items-center gap-2 rounded-[18px] px-5 py-3">
          <Clock className="h-4 w-4" />
          Start Focus Session
        </Link>
        <Link to="/tasks" className="btn-pastel inline-flex items-center gap-2 rounded-[18px] px-5 py-3 text-blush-600">
          <Plus className="h-4 w-4" />
          Add Task
        </Link>
        <Link to="/notes" className="btn-pastel inline-flex items-center gap-2 rounded-[18px] px-5 py-3 text-sky-600">
          <Plus className="h-4 w-4" />
          New Note
        </Link>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Upcoming tasks */}
        <div className="glass-card p-5 animate-fade-in-up stagger-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-extrabold text-text-primary flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-blush-400" />
              Upcoming Tasks
              <span className="chip-pastel bg-blush-100/80 text-blush-600">
                {upcomingTasks.length} left
              </span>
            </h2>
            <Link to="/tasks" className="text-xs font-bold text-lavender-500 hover:text-lavender-600 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2">
            {upcomingTasks.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🎉</div>
                <p className="text-sm font-semibold text-text-muted">No upcoming tasks! Great job!</p>
              </div>
            ) : (
              upcomingTasks.map((task) => {
                const subject = getSubject(task.subjectId);
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 rounded-2xl bg-white/50 px-4 py-3 transition-all hover:bg-white/80 hover:shadow-soft cursor-pointer"
                  >
                    <div className={cn("h-2.5 w-2.5 rounded-full shrink-0", getPriorityColor(task.priority))} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-text-primary truncate">{task.title}</div>
                      <div className="text-xs font-semibold text-text-muted">
                        {subject ? (
                          <span className="flex items-center gap-1">
                            <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subject.color }} />
                            {subject.name}
                          </span>
                        ) : "No subject"}
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-text-muted shrink-0">
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                        : "No due date"}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent sessions */}
        <div className="glass-card p-5 animate-fade-in-up stagger-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-extrabold text-text-primary flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-sky-400" />
              Recent Sessions
            </h2>
            <Link to="/sessions" className="text-xs font-bold text-lavender-500 hover:text-lavender-600 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2">
            {recentSessions.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🌱</div>
                <p className="text-sm font-semibold text-text-muted">No study sessions yet. Start one now!</p>
              </div>
            ) : (
              recentSessions.map((session) => {
                const subject = getSubject(session.subjectId);
                return (
                  <div
                    key={session.id}
                    className="flex items-center gap-3 rounded-2xl bg-white/50 px-4 py-3 transition-all hover:bg-white/80 hover:shadow-soft"
                  >
                    <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: subject?.color || "#B2BEC3" }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-text-primary truncate">{subject ? subject.name : "General Study"}</div>
                      <div className="text-xs font-semibold text-text-muted">{session.notes || "No notes"}</div>
                    </div>
                    <div className="text-xs font-bold text-lavender-500 shrink-0">
                      {formatDuration(session.duration)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Calendar preview */}
      <div className="glass-card p-5 animate-fade-in-up stagger-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-extrabold text-text-primary flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-lavender-400" />
            This Week
          </h2>
          <Link to="/calendar" className="text-xs font-bold text-lavender-500 hover:text-lavender-600 flex items-center gap-1 transition-colors">
            Full calendar <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - date.getDay() + i);
            const dayTasks = data.tasks.filter((t) => {
              if (!t.dueDate) return false;
              const d = new Date(t.dueDate);
              return d.getDate() === date.getDate() && d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
            });
            const isToday = i === new Date().getDay();
            return (
              <div
                key={i}
                className={cn(
                  "rounded-2xl border-2 p-3 text-center transition-all hover:shadow-soft",
                  isToday
                    ? "border-lavender-300 bg-gradient-to-b from-lavender-50 to-blush-50 shadow-soft"
                    : "border-white/40 bg-white/40"
                )}
              >
                <div className="text-[10px] font-bold text-text-muted uppercase">{date.toLocaleDateString("en-US", { weekday: "narrow" })}</div>
                <div className={cn("text-lg font-extrabold mt-1", isToday ? "text-lavender-600" : "text-text-primary")}>
                  {date.getDate()}
                </div>
                {dayTasks.length > 0 && (
                  <div className="mt-1 text-[10px] font-bold text-blush-500">
                    {dayTasks.length} task{dayTasks.length > 1 ? "s" : ""}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Motivational quote */}
      <div className="hero-panel animate-fade-in-up stagger-6">
        <div className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-300 to-warm-300 shadow-soft">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-text-primary">{quote}</p>
          </div>
          <div className="text-2xl opacity-30 animate-pulse-soft">⭐</div>
        </div>
      </div>

      {/* Floating decorations */}
      <div className="fixed bottom-4 right-4 pointer-events-none z-10">
        <div className="text-3xl opacity-10 animate-float-slow">🌸</div>
      </div>
    </div>
  );
}
