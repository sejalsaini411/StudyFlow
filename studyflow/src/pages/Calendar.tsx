import { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { getData } from "../store";
import { cn } from "../lib/utils";

export default function Calendar() {
  const [data] = useState(getData);
  const [currentDate, setCurrentDate] = useState(new Date());
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startingDay = firstDayOfMonth.getDay();
  const monthName = currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const calendarDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < startingDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [startingDay, daysInMonth]);

  const getDayData = (day: number) => {
    const dateStr = new Date(year, month, day).toDateString();
    const tasks = data.tasks.filter((t) => { if (!t.dueDate) return false; return new Date(t.dueDate).toDateString() === dateStr; });
    const sessions = data.sessions.filter((s) => new Date(s.startedAt).toDateString() === dateStr);
    return { tasks, sessions };
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate());
  const selectedDayData = selectedDay ? getDayData(selectedDay) : null;

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6 relative">
      <div className="absolute -top-4 -right-4 text-3xl opacity-[0.06] animate-float-slow pointer-events-none">📅</div>
      <div className="absolute top-20 -left-8 text-2xl opacity-[0.05] animate-float pointer-events-none">🌸</div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary flex items-center gap-2">
            Calendar <span className="text-2xl">📅</span>
          </h1>
          <p className="text-sm font-semibold text-text-muted">Plan your study days beautifully 🌸</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="btn-pastel p-2"><ChevronLeft className="h-4 w-4" /></button>
          <div className="min-w-[160px] text-center font-extrabold text-text-primary text-lg">{monthName}</div>
          <button onClick={nextMonth} className="btn-pastel p-2"><ChevronRight className="h-4 w-4" /></button>
          <button onClick={goToToday} className="btn-pastel text-xs font-bold">Today</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="glass-card p-4 animate-fade-in-up stagger-2">
            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map((d) => (
                <div key={d} className="text-center text-xs font-extrabold text-text-muted uppercase py-2">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, i) => {
                if (!day) return <div key={i} className="h-20 rounded-2xl bg-white/20" />;
                const dayData = getDayData(day);
                const hasTasks = dayData.tasks.length > 0;
                const hasSessions = dayData.sessions.length > 0;
                const today = isToday(day);
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={cn(
                      "relative h-20 rounded-2xl border-2 p-1.5 text-left transition-all hover:shadow-soft",
                      today
                        ? "border-lavender-300 bg-gradient-to-b from-lavender-50 to-blush-50 shadow-soft"
                        : selectedDay === day
                        ? "border-lavender-200 bg-white/70"
                        : "border-white/20 bg-white/30 hover:bg-white/50"
                    )}
                  >
                    <span className={cn("text-sm font-extrabold", today ? "text-lavender-600" : "text-text-primary")}>{day}</span>
                    <div className="mt-0.5 flex flex-wrap gap-0.5">
                      {hasTasks && <div className="h-1.5 w-1.5 rounded-full bg-blush-400" />}
                      {hasSessions && <div className="h-1.5 w-1.5 rounded-full bg-sage-400" />}
                      {dayData.tasks.length > 1 && <span className="text-[8px] font-bold text-blush-400">{dayData.tasks.length}</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-card p-5 animate-fade-in-up stagger-3">
            <h3 className="font-extrabold text-text-primary mb-1">
              {selectedDay ? new Date(year, month, selectedDay).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "Select a day"}
            </h3>
            <div className="space-y-4 mt-4">
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-text-muted mb-2 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-blush-400" /> Tasks
                </h4>
                {selectedDayData && selectedDayData.tasks.length > 0 ? (
                  <div className="space-y-2">
                    {selectedDayData.tasks.map((task) => {
                      const subject = data.subjects.find((s) => s.id === task.subjectId);
                      return (
                        <div key={task.id} className="flex items-center gap-2 rounded-2xl bg-white/50 px-3 py-2">
                          <div className={cn("h-2 w-2 rounded-full shrink-0", task.status === "done" ? "bg-sage-400" : task.priority === "high" ? "bg-blush-400" : task.priority === "medium" ? "bg-warm-400" : "bg-sky-400")} />
                          <span className={cn("text-sm flex-1 font-bold", task.status === "done" ? "text-text-muted line-through" : "text-text-primary")}>{task.title}</span>
                          {subject && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: subject.color + "20", color: subject.color }}>{subject.name}</span>}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-text-muted">No tasks for this day. 🌟</p>
                )}
              </div>
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-text-muted mb-2 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-sage-400" /> Sessions
                </h4>
                {selectedDayData && selectedDayData.sessions.length > 0 ? (
                  <div className="space-y-2">
                    {selectedDayData.sessions.map((session) => {
                      const subject = data.subjects.find((s) => s.id === session.subjectId);
                      return (
                        <div key={session.id} className="flex items-center gap-2 rounded-2xl bg-white/50 px-3 py-2">
                          <div className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: subject?.color || "#B2BEC3" }} />
                          <span className="text-sm font-bold text-text-primary flex-1">{subject?.name || "General Study"}</span>
                          <span className="text-xs font-bold text-lavender-500">{session.duration}m</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-text-muted">No sessions for this day. 🌱</p>
                )}
              </div>
            </div>
          </div>

          <div className="glass-card p-4 animate-fade-in-up stagger-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-text-muted mb-2">Legend</h4>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-text-secondary"><div className="h-2 w-2 rounded-full bg-blush-400" /> Tasks due</div>
              <div className="flex items-center gap-2 text-xs font-bold text-text-secondary"><div className="h-2 w-2 rounded-full bg-sage-400" /> Study sessions</div>
              <div className="flex items-center gap-2 text-xs font-bold text-text-secondary"><div className="h-2 w-2 rounded-full bg-lavender-400" /> Today</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
