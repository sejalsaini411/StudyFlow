import { useState, useMemo } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowUpCircle,
  ArrowDownCircle,
  X,
  Search,
  Flag,
} from "lucide-react";
import { getData, saveData } from "../store";
import { cn } from "../lib/utils";
import type { Task } from "../types";

export default function Tasks() {
  const [data, setData] = useState(getData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<"all" | "todo" | "in-progress" | "done">("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | "low" | "medium" | "high">("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    subjectId: "",
    priority: "medium" as Task["priority"],
    status: "todo" as Task["status"],
    dueDate: "",
  });

  const tasks = useMemo(() => {
    return data.tasks
      .filter((t) => {
        if (filter !== "all" && t.status !== filter) return false;
        if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return t.title.toLowerCase().includes(q) || (t.description || "").toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        const statusOrder = { todo: 0, "in-progress": 1, done: 2 };
        if (statusOrder[a.status] !== statusOrder[b.status]) return statusOrder[a.status] - statusOrder[b.status];
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) return priorityOrder[a.priority] - priorityOrder[b.priority];
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
  }, [data, filter, priorityFilter, search]);

  const getSubject = (id: string | null) => data.subjects.find((s) => s.id === id);

  const openCreate = () => {
    setEditingTask(null);
    setForm({ title: "", description: "", subjectId: data.subjects[0]?.id || "", priority: "medium", status: "todo", dueDate: "" });
    setIsModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setForm({ title: task.title, description: task.description || "", subjectId: task.subjectId || "", priority: task.priority, status: task.status, dueDate: task.dueDate ? task.dueDate.split("T")[0] : "" });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const updated = { ...data, tasks: data.tasks.filter((t) => t.id !== id) };
    saveData(updated);
    setData(updated);
  };

  const toggleStatus = (task: Task) => {
    const nextStatus: Task["status"] = task.status === "done" ? "todo" : task.status === "todo" ? "in-progress" : "done";
    const updated = { ...data, tasks: data.tasks.map((t) => t.id === task.id ? { ...t, status: nextStatus, completedAt: nextStatus === "done" ? new Date().toISOString() : null } : t) };
    saveData(updated);
    setData(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const updated = { ...data };
    if (editingTask) {
      updated.tasks = updated.tasks.map((t) => t.id === editingTask.id ? { ...t, title: form.title.trim(), description: form.description.trim(), subjectId: form.subjectId || null, priority: form.priority, status: form.status, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null } : t);
    } else {
      const newTask: Task = { id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, title: form.title.trim(), description: form.description.trim(), subjectId: form.subjectId || null, priority: form.priority, status: form.status, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null, createdAt: new Date().toISOString(), completedAt: null };
      updated.tasks = [newTask, ...updated.tasks];
    }
    saveData(updated);
    setData(updated);
    setIsModalOpen(false);
  };

  const getPriorityIcon = (p: Task["priority"]) => {
    if (p === "high") return <AlertTriangle className="h-3.5 w-3.5 text-blush-500" />;
    if (p === "medium") return <ArrowUpCircle className="h-3.5 w-3.5 text-warm-500" />;
    return <ArrowDownCircle className="h-3.5 w-3.5 text-sky-500" />;
  };

  const getPriorityBadge = (p: Task["priority"]) => {
    const map = { high: "bg-blush-100/80 text-blush-600 border-blush-200", medium: "bg-warm-100/80 text-warm-600 border-warm-200", low: "bg-sky-100/80 text-sky-600 border-sky-200" };
    return map[p];
  };

  const isOverdue = (task: Task) => {
    if (task.status === "done" || !task.dueDate) return false;
    return new Date(task.dueDate) < new Date();
  };

  const filterPills = [
    { key: "all", label: "All ✨", color: "bg-lavender-100/80 text-lavender-600" },
    { key: "todo", label: "To Do 📝", color: "bg-sky-100/80 text-sky-600" },
    { key: "in-progress", label: "In Progress 🌱", color: "bg-warm-100/80 text-warm-600" },
    { key: "done", label: "Done 🎉", color: "bg-sage-100/80 text-sage-600" },
  ] as const;

  const priorityPills = [
    { key: "all", label: "All" },
    { key: "high", label: "High 🔥" },
    { key: "medium", label: "Medium 🌟" },
    { key: "low", label: "Low 💫" },
  ] as const;

  return (
    <div className="space-y-6 relative">
      <div className="absolute -top-4 -right-4 text-3xl opacity-[0.06] animate-float-slow pointer-events-none">📝</div>
      <div className="absolute top-20 -left-8 text-2xl opacity-[0.05] animate-float pointer-events-none">✨</div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary flex items-center gap-2">
            My Tasks <span className="text-2xl">📝</span>
            <span className="chip-pastel bg-lavender-100/80 text-lavender-600">{data.tasks.filter(t => t.status !== "done").length} left</span>
          </h1>
          <p className="text-sm font-semibold text-text-muted">Keep track of your assignments and deadlines ✨</p>
        </div>
        <button onClick={openCreate} className="btn-primary inline-flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 animate-fade-in-up stagger-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lavender-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks... 🔍" className="input-pastel pl-10" />
        </div>
        <div className="flex flex-wrap gap-2">
          {filterPills.map((p) => (
            <button key={p.key} onClick={() => setFilter(p.key)} className={cn("chip-pastel transition-all hover:scale-105", filter === p.key ? p.color : "bg-white/50 text-text-muted")}>
              {p.label}
            </button>
          ))}
          {priorityPills.map((p) => (
            <button key={p.key} onClick={() => setPriorityFilter(p.key)} className={cn("chip-pastel transition-all hover:scale-105", priorityFilter === p.key ? "bg-blush-100/80 text-blush-600" : "bg-white/50 text-text-muted")}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="glass-card overflow-hidden animate-fade-in-up stagger-3">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-5xl mb-3">🎉</div>
            <h3 className="text-lg font-extrabold text-text-primary">No tasks found</h3>
            <p className="text-sm font-semibold text-text-muted mt-1">{search || filter !== "all" || priorityFilter !== "all" ? "Try adjusting your filters! ✨" : "Get started by adding your first task! 🌟"}</p>
          </div>
        ) : (
          <div className="divide-y divide-white/40">
            {tasks.map((task, i) => {
              const subject = getSubject(task.subjectId);
              const overdue = isOverdue(task);
              return (
                <div key={task.id} className={cn("group flex items-start gap-3 px-4 py-3 transition-all hover:bg-white/40", task.status === "done" && "bg-white/20", i % 2 === 0 && "bg-white/10", overdue && "bg-blush-50/30")}>
                  <button onClick={() => toggleStatus(task)} className="mt-0.5 shrink-0 transition-all hover:scale-110">
                    {task.status === "done" ? (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-sage-300 to-sage-400 shadow-soft">
                        <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                      </div>
                    ) : task.status === "in-progress" ? (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-warm-300 to-warm-400 shadow-soft">
                        <Flag className="h-3 w-3 text-white" />
                      </div>
                    ) : (
                      <div className="h-6 w-6 rounded-full border-2 border-lavender-200 hover:border-lavender-400 transition-all" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn("text-sm font-bold", task.status === "done" ? "text-text-muted line-through" : "text-text-primary")}>{task.title}</span>
                      <span className={cn("chip-pastel", getPriorityBadge(task.priority))}>
                        {getPriorityIcon(task.priority)} {task.priority}
                      </span>
                      {subject && (
                        <span className="chip-pastel bg-white/60 text-text-secondary" style={{ borderColor: subject.color + "30" }}>
                          <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subject.color }} />
                          {subject.name}
                        </span>
                      )}
                    </div>
                    {task.description && <p className="mt-0.5 text-xs font-semibold text-text-muted line-clamp-1">{task.description}</p>}
                    {task.dueDate && (
                      <div className={cn("mt-1 flex items-center gap-1 text-xs font-bold", overdue ? "text-blush-500" : "text-text-muted")}>
                        <Clock className="h-3 w-3" />
                        {overdue ? "Overdue: " : "Due: "}
                        {new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(task)} className="rounded-xl p-1.5 text-text-muted hover:bg-lavender-50 hover:text-lavender-600 transition-all">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDelete(task.id)} className="rounded-xl p-1.5 text-text-muted hover:bg-blush-50 hover:text-blush-600 transition-all">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg glass-card p-6 shadow-glass max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-text-primary">{editingTask ? "Edit Task" : "New Task"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-xl p-2 text-text-muted hover:bg-lavender-50 hover:text-text-primary transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Title *</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-pastel" placeholder="Task title" required />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-pastel" rows={2} placeholder="Optional details" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-text-secondary mb-1">Subject</label>
                  <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="input-pastel">
                    <option value="">None</option>
                    {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-text-secondary mb-1">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Task["priority"] })} className="input-pastel">
                    <option value="low">Low 💫</option>
                    <option value="medium">Medium 🌟</option>
                    <option value="high">High 🔥</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-text-secondary mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Task["status"] })} className="input-pastel">
                    <option value="todo">To Do 📝</option>
                    <option value="in-progress">In Progress 🌱</option>
                    <option value="done">Done 🎉</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-text-secondary mb-1">Due Date</label>
                  <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="input-pastel" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-pastel">Cancel</button>
                <button type="submit" className="btn-primary">{editingTask ? "Save" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
