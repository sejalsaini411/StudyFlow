import { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock,
  BookOpen,
  ChevronDown,
  Sparkles,
  Heart,
  Star,
  Coffee,
} from "lucide-react";
import { getData, saveData } from "../store";
import { formatDuration, cn } from "../lib/utils";
import type { StudySession } from "../types";

type TimerMode = "focus" | "shortBreak" | "longBreak";

export default function Sessions() {
  const [data, setData] = useState(getData);
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(data.settings.pomodoroDuration * 60);
  const [mode, setMode] = useState<TimerMode>("focus");
  const [sessionCount, setSessionCount] = useState(0);
  const [activeSession, setActiveSession] = useState<StudySession | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [subjectDropdown, setSubjectDropdown] = useState(false);
  const [sessionNotes, setSessionNotes] = useState("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getDuration = useCallback((m: TimerMode) => {
    if (m === "focus") return data.settings.pomodoroDuration * 60;
    if (m === "shortBreak") return data.settings.shortBreakDuration * 60;
    return data.settings.longBreakDuration * 60;
  }, [data.settings.pomodoroDuration, data.settings.shortBreakDuration, data.settings.longBreakDuration]);

  const switchMode = useCallback((m: TimerMode) => {
    setMode(m);
    setTimeLeft(getDuration(m));
    setIsRunning(false);
  }, [getDuration]);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            if (mode === "focus") setSessionCount((c) => c + 1);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning, mode]);

  const startTimer = () => {
    if (!isRunning && mode === "focus" && !activeSession) {
      const session: StudySession = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        subjectId: selectedSubject,
        duration: 0,
        startedAt: new Date().toISOString(),
        endedAt: null,
        notes: sessionNotes,
      };
      setActiveSession(session);
    }
    setIsRunning(true);
  };

  const pauseTimer = () => setIsRunning(false);
  const resetTimer = () => { setIsRunning(false); setTimeLeft(getDuration(mode)); };

  const stopSession = () => {
    if (activeSession) {
      const elapsedMinutes = Math.floor((getDuration("focus") - timeLeft) / 60);
      const completedSession = { ...activeSession, duration: elapsedMinutes > 0 ? elapsedMinutes : 1, endedAt: new Date().toISOString() };
      const updated = { ...data, sessions: [completedSession, ...data.sessions] };
      saveData(updated);
      setData(updated);
      setActiveSession(null);
    }
    setIsRunning(false);
    setTimeLeft(getDuration("focus"));
    setMode("focus");
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const modeConfig = {
    focus: { label: "Focus Time", emoji: "✨", color: "text-lavender-600", bg: "from-lavender-300 to-lavender-400", accent: "bg-lavender-500", circle: "border-lavender-300", bar: "bg-lavender-400" },
    shortBreak: { label: "Short Break", emoji: "☕", color: "text-sky-600", bg: "from-sky-300 to-sky-400", accent: "bg-sky-500", circle: "border-sky-300", bar: "bg-sky-400" },
    longBreak: { label: "Long Break", emoji: "🌿", color: "text-sage-600", bg: "from-sage-300 to-sage-400", accent: "bg-sage-500", circle: "border-sage-300", bar: "bg-sage-400" },
  };

  const config = modeConfig[mode];
  const recentSessions = [...data.sessions].sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()).slice(0, 10);
  const getSubject = (id: string | null) => data.subjects.find((s) => s.id === id);
  const totalMinutesToday = data.sessions.filter((s) => { const d = new Date(s.startedAt); const today = new Date(); return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear(); }).reduce((sum, s) => sum + s.duration, 0);

  return (
    <div className="space-y-6 relative">
      <div className="absolute -top-4 -right-4 text-3xl opacity-[0.06] animate-float-slow pointer-events-none">⏰</div>
      <div className="absolute top-20 -left-8 text-2xl opacity-[0.05] animate-float pointer-events-none">✨</div>

      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-extrabold tracking-tight text-text-primary flex items-center gap-2">
          Focus Timer <span className="text-2xl">⏰</span>
        </h1>
        <p className="text-sm font-semibold text-text-muted">Stay focused and take mindful breaks 🌸</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Timer */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card p-6 animate-fade-in-up stagger-2">
            {/* Mode selector */}
            <div className="flex justify-center gap-2 mb-6">
              {(["focus", "shortBreak", "longBreak"] as TimerMode[]).map((m) => {
                const mc = modeConfig[m];
                return (
                  <button key={m} onClick={() => switchMode(m)} className={cn("flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all duration-300 hover:scale-105", mode === m ? `bg-gradient-to-r ${mc.bg} text-white shadow-soft` : "bg-white/50 text-text-muted hover:bg-white/80")}>
                    <span>{mc.emoji}</span> {mc.label}
                  </button>
                );
              })}
            </div>

            {/* Timer display */}
            <div className="text-center mb-6">
              <div className="relative inline-flex items-center justify-center">
                {/* Circular progress background */}
                <div className={cn("w-64 h-64 rounded-full border-4 flex items-center justify-center", config.circle, "bg-white/30 backdrop-blur-sm")}>
                  <div className="absolute inset-2 rounded-full border-2 border-white/40" />
                  <div className="text-center">
                    <div className={cn("text-7xl font-extrabold tracking-tight tabular-nums", config.color)}>
                      {formatTime(timeLeft)}
                    </div>
                    <div className="text-sm font-bold text-text-muted mt-2">
                      {mode === "focus" ? (
                        <span className="flex items-center justify-center gap-1">
                          <Sparkles className="h-3.5 w-3.5" /> Session {sessionCount + 1} • {sessionCount % data.settings.longBreakInterval === 0 && sessionCount > 0 ? "Long break soon!" : "Stay focused 💪"}
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-1">
                          <Coffee className="h-3.5 w-3.5" /> Take a breather ☕
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {isRunning && mode === "focus" && (
                  <div className="absolute inset-0 rounded-full animate-pulse-soft border-4 border-lavender-200/30" />
                )}
              </div>
            </div>

            {/* Subject selector */}
            {mode === "focus" && (
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <button onClick={() => setSubjectDropdown(!subjectDropdown)} className="btn-pastel inline-flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    {selectedSubject ? getSubject(selectedSubject)?.name || "Select Subject" : "Select Subject"}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {subjectDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setSubjectDropdown(false)} />
                      <div className="absolute left-1/2 z-20 mt-1 w-48 -translate-x-1/2 rounded-2xl border border-white/60 bg-white/95 backdrop-blur-xl py-1 shadow-glass">
                        <button onClick={() => { setSelectedSubject(null); setSubjectDropdown(false); }} className="flex w-full px-3 py-2 text-sm font-bold text-text-primary hover:bg-lavender-50 transition-colors">General Study</button>
                        {data.subjects.map((s) => (
                          <button key={s.id} onClick={() => { setSelectedSubject(s.id); setSubjectDropdown(false); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm font-bold text-text-primary hover:bg-lavender-50 transition-colors">
                            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} /> {s.name}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex justify-center gap-3">
              {!isRunning ? (
                <button onClick={startTimer} className={cn("flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-lg transition-all hover:scale-110 hover:shadow-soft-lg bg-gradient-to-br", config.bg)}>
                  <Play className="h-7 w-7 ml-0.5" />
                </button>
              ) : (
                <button onClick={pauseTimer} className={cn("flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-lg transition-all hover:scale-110 hover:shadow-soft-lg bg-gradient-to-br", config.bg)}>
                  <Pause className="h-7 w-7" />
                </button>
              )}
              <button onClick={resetTimer} className="flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-white/60 bg-white/70 text-text-muted shadow-soft transition-all hover:scale-110 hover:bg-white/90">
                <RotateCcw className="h-5 w-5" />
              </button>
              {activeSession && (
                <button onClick={stopSession} className="flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-blush-200 bg-white/70 text-blush-500 shadow-soft transition-all hover:scale-110 hover:bg-blush-50">
                  <CheckCircle2 className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          {/* Session notes */}
          {mode === "focus" && (
            <div className="glass-card p-5 animate-fade-in-up stagger-3">
              <label className="block text-sm font-bold text-text-secondary mb-2 flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 text-blush-400" /> Session Notes
              </label>
              <textarea value={sessionNotes} onChange={(e) => setSessionNotes(e.target.value)} className="input-pastel" rows={3} placeholder="What are you working on? 📝" />
            </div>
          )}
        </div>

        {/* Sidebar stats */}
        <div className="space-y-4">
          <div className="glass-card p-5 animate-fade-in-up stagger-3">
            <h3 className="text-sm font-extrabold text-text-primary flex items-center gap-2">
              <Clock className="h-4 w-4 text-lavender-400" /> Today
            </h3>
            <div className="mt-3 text-3xl font-extrabold text-text-primary">{formatDuration(totalMinutesToday)}</div>
            <p className="text-xs font-bold text-text-muted">Total study time ✨</p>
            <div className="mt-3 progress-pastel">
              <div className="h-full rounded-full bg-gradient-to-r from-lavender-300 to-blush-300 transition-all duration-700" style={{ width: `${Math.min(100, (totalMinutesToday / 120) * 100)}%` }} />
            </div>
            <p className="text-[10px] font-bold text-text-muted mt-1">Goal: 2 hours 🎯</p>
          </div>

          <div className="glass-card p-5 animate-fade-in-up stagger-4">
            <h3 className="text-sm font-extrabold text-text-primary mb-3">Recent Sessions</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-pastel">
              {recentSessions.length === 0 ? (
                <p className="text-sm font-semibold text-text-muted">No sessions yet. Start focusing! 🌟</p>
              ) : (
                recentSessions.map((session) => {
                  const subject = getSubject(session.subjectId);
                  return (
                    <div key={session.id} className="flex items-center gap-2 rounded-2xl bg-white/50 px-3 py-2 transition-all hover:bg-white/80 hover:shadow-soft">
                      <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: subject?.color || "#B2BEC3" }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-text-primary truncate">{subject?.name || "General"}</div>
                        <div className="text-xs font-bold text-text-muted">{new Date(session.startedAt).toLocaleDateString()}</div>
                      </div>
                      <div className="text-xs font-extrabold text-lavender-500">{formatDuration(session.duration)}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Motivation card */}
          <div className="glass-card p-4 animate-fade-in-up stagger-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-lavender-200 to-blush-200">
                <Star className="h-4 w-4 text-white" />
              </div>
              <p className="text-xs font-bold text-text-secondary">"Focus is the key to mastering anything." 💫</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
