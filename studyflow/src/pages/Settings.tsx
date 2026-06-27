import { useState } from "react";
import {
  Settings2,
  Download,
  Upload,
  RotateCcw,
  Moon,
  Sun,
  Monitor,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Heart,
} from "lucide-react";
import { getData, saveData, exportData, importData } from "../store";
import type { AppSettings } from "../types";

export default function Settings() {
  const [data, setData] = useState(getData);
  const [settings, setSettings] = useState<AppSettings>(data.settings);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const updateSettings = (partial: Partial<AppSettings>) => {
    const updated = { ...settings, ...partial };
    setSettings(updated);
    const newData = { ...data, settings: updated };
    saveData(newData);
    setData(newData);
  };

  const handleExport = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `studyflow-export-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    if (importData(importText.trim())) {
      setImportStatus("success");
      setData(getData());
      setImportText("");
      setTimeout(() => setShowImport(false), 1500);
    } else {
      setImportStatus("error");
    }
  };

  const handleReset = () => {
    localStorage.removeItem("studyflow-data");
    setShowResetConfirm(false);
    window.location.reload();
  };

  const themes = [
    { key: "light" as const, label: "Light", icon: Sun, color: "from-sky-300 to-sky-400", textColor: "text-sky-600", bg: "bg-sky-50/80" },
    { key: "dark" as const, label: "Dark", icon: Moon, color: "from-lavender-300 to-lavender-400", textColor: "text-lavender-600", bg: "bg-lavender-50/80" },
    { key: "system" as const, label: "System", icon: Monitor, color: "from-sage-300 to-sage-400", textColor: "text-sage-600", bg: "bg-sage-50/80" },
  ];

  return (
    <div className="space-y-6 relative">
      <div className="absolute -top-4 -right-4 text-3xl opacity-[0.06] animate-float-slow pointer-events-none">⚙️</div>
      <div className="absolute top-20 -left-8 text-2xl opacity-[0.05] animate-float pointer-events-none">✨</div>

      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-extrabold tracking-tight text-text-primary flex items-center gap-2">
          Settings <span className="text-2xl">⚙️</span>
        </h1>
        <p className="text-sm font-semibold text-text-muted">Make StudyFlow feel just right for you 💫</p>
      </div>

      {/* Pomodoro Settings */}
      <div className="glass-card p-5 animate-fade-in-up stagger-2">
        <h2 className="text-lg font-extrabold text-text-primary flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-lavender-300 to-lavender-400 shadow-soft">
            <Clock className="h-4 w-4 text-white" />
          </div>
          Focus Timer
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            { label: "Focus Duration", value: settings.pomodoroDuration, key: "pomodoroDuration", emoji: "✨" },
            { label: "Short Break", value: settings.shortBreakDuration, key: "shortBreakDuration", emoji: "☕" },
            { label: "Long Break", value: settings.longBreakDuration, key: "longBreakDuration", emoji: "🌿" },
            { label: "Break Interval", value: settings.longBreakInterval, key: "longBreakInterval", emoji: "🔄" },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-bold text-text-secondary mb-1">{field.label} {field.emoji}</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={field.key === "longBreakInterval" ? 10 : 120}
                  value={field.value}
                  onChange={(e) => updateSettings({ [field.key]: parseInt(e.target.value) || (field.key === "longBreakInterval" ? 4 : 25) })}
                  className="input-pastel w-24 text-center font-extrabold"
                />
                <span className="text-xs font-bold text-text-muted">{field.key === "longBreakInterval" ? "sessions" : "minutes"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Theme */}
      <div className="glass-card p-5 animate-fade-in-up stagger-3">
        <h2 className="text-lg font-extrabold text-text-primary flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blush-300 to-blush-400 shadow-soft">
            <Settings2 className="h-4 w-4 text-white" />
          </div>
          Appearance
        </h2>
        <div className="mt-4">
          <label className="block text-sm font-bold text-text-secondary mb-2">Theme</label>
          <div className="flex gap-3">
            {themes.map((t) => (
              <button
                key={t.key}
                onClick={() => updateSettings({ theme: t.key })}
                className={
                  settings.theme === t.key
                    ? "flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-soft bg-gradient-to-r " + t.color
                    : "flex items-center gap-2 rounded-2xl border-2 border-white/60 bg-white/50 px-4 py-3 text-sm font-bold text-text-secondary hover:bg-white/80 transition-all hover:scale-105"
                }
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="glass-card p-5 animate-fade-in-up stagger-4">
        <h2 className="text-lg font-extrabold text-text-primary flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sage-300 to-sage-400 shadow-soft">
            <Download className="h-4 w-4 text-white" />
          </div>
          Data Management
        </h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button onClick={handleExport} className="btn-pastel inline-flex items-center gap-2 text-sage-600">
            <Download className="h-4 w-4" /> Export Data
          </button>
          <button onClick={() => { setShowImport(!showImport); setImportStatus("idle"); }} className="btn-pastel inline-flex items-center gap-2 text-sky-600">
            <Upload className="h-4 w-4" /> Import Data
          </button>
          <button onClick={() => setShowResetConfirm(true)} className="btn-pastel inline-flex items-center gap-2 text-blush-600 hover:bg-blush-50">
            <RotateCcw className="h-4 w-4" /> Reset All Data
          </button>
        </div>

        {showImport && (
          <div className="mt-4 rounded-2xl bg-white/50 border border-white/60 p-4">
            <label className="block text-sm font-bold text-text-secondary mb-2">Paste JSON data: 📝</label>
            <textarea
              value={importText}
              onChange={(e) => { setImportText(e.target.value); setImportStatus("idle"); }}
              className="input-pastel font-mono"
              rows={4}
              placeholder={`{"subjects":[],"tasks":[],...}`}
            />
            <div className="mt-2 flex items-center gap-2">
              <button onClick={handleImport} className="btn-primary">Import</button>
              {importStatus === "success" && (
                <span className="flex items-center gap-1 text-sm font-bold text-sage-600">
                  <CheckCircle2 className="h-4 w-4" /> Imported successfully! 🎉
                </span>
              )}
              {importStatus === "error" && (
                <span className="flex items-center gap-1 text-sm font-bold text-blush-600">
                  <AlertTriangle className="h-4 w-4" /> Invalid JSON data. 🥺
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* About */}
      <div className="glass-card p-5 animate-fade-in-up stagger-5">
        <h2 className="text-lg font-extrabold text-text-primary flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-warm-300 to-warm-400 shadow-soft">
            <Heart className="h-4 w-4 text-white" />
          </div>
          About StudyFlow
        </h2>
        <p className="mt-2 text-sm font-semibold text-text-muted">
          StudyFlow v1.0 — A cute, cozy study management app built with React, TypeScript, and Tailwind CSS. All data is stored locally in your browser. ✨
        </p>
        <div className="mt-3 text-xs font-bold text-text-muted">
          Subjects: {data.subjects.length} 💜 Tasks: {data.tasks.length} 📝 Notes: {data.notes.length} 💭 Sessions: {data.sessions.length} ⏰
        </div>
      </div>

      {/* Reset confirmation */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm glass-card p-6 shadow-glass animate-scale-in">
            <div className="flex items-center gap-3 text-blush-600 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blush-100">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-extrabold">Reset Everything? 🥺</h3>
            </div>
            <p className="text-sm font-semibold text-text-muted">
              This will permanently delete all your subjects, tasks, notes, and sessions. This action cannot be undone!
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowResetConfirm(false)} className="btn-pastel">Cancel</button>
              <button onClick={handleReset} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blush-400 to-blush-500 px-4 py-2 text-sm font-bold text-white shadow-soft hover:shadow-lg transition-all hover:scale-105">
                <RotateCcw className="h-4 w-4" /> Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
