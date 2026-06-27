import { useState } from "react";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  MoreVertical,
  X,
  Check,
  GraduationCap,
} from "lucide-react";
import { getData, saveData } from "../store";
import { cn, SUBJECT_COLORS } from "../lib/utils";
import type { Subject } from "../types";

export default function Subjects() {
  const [data, setData] = useState(getData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [form, setForm] = useState({ name: "", description: "", color: SUBJECT_COLORS[0] });
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const subjects = data.subjects;

  const openCreate = () => {
    setEditingSubject(null);
    setForm({ name: "", description: "", color: SUBJECT_COLORS[0] });
    setIsModalOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setForm({ name: subject.name, description: subject.description || "", color: subject.color });
    setMenuOpen(null);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const updated = {
      ...data,
      subjects: data.subjects.filter((s) => s.id !== id),
      tasks: data.tasks.filter((t) => t.subjectId !== id),
      notes: data.notes.filter((n) => n.subjectId !== id),
      sessions: data.sessions.filter((s) => s.subjectId !== id),
      goals: data.goals.filter((g) => g.subjectId !== id),
    };
    saveData(updated);
    setData(updated);
    setMenuOpen(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const updated = { ...data };
    if (editingSubject) {
      updated.subjects = updated.subjects.map((s) =>
        s.id === editingSubject.id
          ? { ...s, name: form.name.trim(), description: form.description.trim(), color: form.color }
          : s
      );
    } else {
      const newSubject: Subject = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: form.name.trim(),
        description: form.description.trim(),
        color: form.color,
        createdAt: new Date().toISOString(),
      };
      updated.subjects = [...updated.subjects, newSubject];
    }
    saveData(updated);
    setData(updated);
    setIsModalOpen(false);
  };

  const getTaskCount = (subjectId: string) => data.tasks.filter((t) => t.subjectId === subjectId).length;
  const getCompletedTaskCount = (subjectId: string) => data.tasks.filter((t) => t.subjectId === subjectId && t.status === "done").length;
  const getStudyTime = (subjectId: string) => data.sessions.filter((s) => s.subjectId === subjectId).reduce((sum, s) => sum + s.duration, 0);

  return (
    <div className="space-y-6 relative">
      {/* Floating decorations */}
      <div className="absolute -top-4 -right-4 text-3xl opacity-[0.07] animate-float-slow pointer-events-none">📚</div>
      <div className="absolute top-20 -left-8 text-2xl opacity-[0.05] animate-float pointer-events-none">🌸</div>

      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary flex items-center gap-2">
            My Subjects <span className="text-2xl">📚</span>
          </h1>
          <p className="text-sm font-semibold text-text-muted">Organize your study areas with cute colors!</p>
        </div>
        <button onClick={openCreate} className="btn-primary inline-flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Subject
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center glass-card py-16 text-center animate-fade-in-up">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-lavender-200 to-blush-200 shadow-soft mb-4">
            <BookOpen className="h-10 w-10 text-lavender-500" />
          </div>
          <h3 className="text-lg font-extrabold text-text-primary">No subjects yet</h3>
          <p className="text-sm font-semibold text-text-muted max-w-sm mt-1">Create subjects to organize your tasks, notes, and study sessions! ✨</p>
          <button onClick={openCreate} className="mt-4 btn-primary inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Subject
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject, i) => {
            const taskCount = getTaskCount(subject.id);
            const completedCount = getCompletedTaskCount(subject.id);
            const studyMinutes = getStudyTime(subject.id);
            const progress = taskCount > 0 ? Math.round((completedCount / taskCount) * 100) : 0;
            return (
              <div key={subject.id} className={cn("glass-card-hover p-5 animate-fade-in-up", `stagger-${Math.min(i + 1, 6)}`)}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-soft" style={{ backgroundColor: subject.color + "25" }}>
                      <GraduationCap className="h-6 w-6" style={{ color: subject.color }} />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-text-primary">{subject.name}</h3>
                      {subject.description && <p className="text-xs font-semibold text-text-muted mt-0.5 line-clamp-1">{subject.description}</p>}
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpen(menuOpen === subject.id ? null : subject.id)}
                      className="rounded-xl p-2 text-text-muted hover:bg-lavender-50 hover:text-text-primary transition-all"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {menuOpen === subject.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(null)} />
                        <div className="absolute right-0 z-20 mt-1 w-36 rounded-2xl border border-white/60 bg-white/95 backdrop-blur-xl py-1 shadow-glass">
                          <button onClick={() => openEdit(subject)} className="flex w-full items-center gap-2 px-3 py-2 text-sm font-semibold text-text-primary hover:bg-lavender-50 transition-colors">
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button onClick={() => handleDelete(subject.id)} className="flex w-full items-center gap-2 px-3 py-2 text-sm font-semibold text-blush-500 hover:bg-blush-50 transition-colors">
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-white/50 p-2">
                    <div className="text-lg font-extrabold text-text-primary">{taskCount}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wide text-text-muted">Tasks</div>
                  </div>
                  <div className="rounded-2xl bg-white/50 p-2">
                    <div className="text-lg font-extrabold text-text-primary">{studyMinutes > 0 ? `${Math.floor(studyMinutes / 60)}h` : "0h"}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wide text-text-muted">Studied</div>
                  </div>
                  <div className="rounded-2xl bg-white/50 p-2">
                    <div className="text-lg font-extrabold text-text-primary">{progress}%</div>
                    <div className="text-[10px] font-bold uppercase tracking-wide text-text-muted">Done</div>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="progress-pastel">
                    <div className="rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: subject.color }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-card p-6 shadow-glass animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-text-primary">{editingSubject ? "Edit Subject" : "New Subject"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-xl p-2 text-text-muted hover:bg-lavender-50 hover:text-text-primary transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-pastel"
                  placeholder="e.g. Mathematics"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Description</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-pastel"
                  placeholder="Optional description"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-2">Color</label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, color: c })}
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all hover:scale-110",
                        form.color === c ? "border-text-primary scale-110" : "border-transparent"
                      )}
                      style={{ backgroundColor: c }}
                    >
                      {form.color === c && <Check className="h-4 w-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-pastel">Cancel</button>
                <button type="submit" className="btn-primary">{editingSubject ? "Save" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
