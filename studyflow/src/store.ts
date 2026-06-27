import { v4 as uuidv4 } from "uuid";
import type { AppData, Subject, Task, Note, StudySession, Goal, AppSettings } from "./types";

const STORAGE_KEY = "studyflow-data";

let cachedData: AppData | null = null;
let initPromise: Promise<AppData> | null = null;

const defaultSettings: AppSettings = {
  pomodoroDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  theme: "light",
  aiPersonality: "encouraging",
};

function createDemoData(): AppData {
  const subjects: Subject[] = [
    { id: uuidv4(), name: "Mathematics", color: "#3b82f6", description: "Calculus, Linear Algebra, Statistics", createdAt: new Date().toISOString() },
    { id: uuidv4(), name: "Computer Science", color: "#10b981", description: "Algorithms, Data Structures, System Design", createdAt: new Date().toISOString() },
    { id: uuidv4(), name: "Physics", color: "#f59e0b", description: "Mechanics, Electromagnetism, Thermodynamics", createdAt: new Date().toISOString() },
    { id: uuidv4(), name: "History", color: "#8b5cf6", description: "World History, Modern Era", createdAt: new Date().toISOString() },
  ];

  const tasks: Task[] = [
    { id: uuidv4(), title: "Complete calculus problem set", subjectId: subjects[0].id, priority: "high", status: "todo", dueDate: new Date(Date.now() + 86400000).toISOString(), createdAt: new Date().toISOString(), completedAt: null, description: "Chapters 4-6 exercises" },
    { id: uuidv4(), title: "Study for midterm exam", subjectId: subjects[0].id, priority: "high", status: "in-progress", dueDate: new Date(Date.now() + 172800000).toISOString(), createdAt: new Date().toISOString(), completedAt: null, description: "Review all notes from semester" },
    { id: uuidv4(), title: "Implement binary search tree", subjectId: subjects[1].id, priority: "medium", status: "todo", dueDate: new Date(Date.now() + 259200000).toISOString(), createdAt: new Date().toISOString(), completedAt: null, description: "In Python with unit tests" },
    { id: uuidv4(), title: "Read Chapter 12", subjectId: subjects[2].id, priority: "medium", status: "done", dueDate: new Date(Date.now() - 86400000).toISOString(), createdAt: new Date().toISOString(), completedAt: new Date().toISOString(), description: "Wave mechanics fundamentals" },
    { id: uuidv4(), title: "Essay on Cold War", subjectId: subjects[3].id, priority: "high", status: "todo", dueDate: new Date(Date.now() + 432000000).toISOString(), createdAt: new Date().toISOString(), completedAt: null, description: "1500 words, APA format" },
    { id: uuidv4(), title: "Practice LeetCode problems", subjectId: subjects[1].id, priority: "low", status: "todo", dueDate: new Date(Date.now() + 604800000).toISOString(), createdAt: new Date().toISOString(), completedAt: null, description: "5 easy, 3 medium" },
  ];

  const notes: Note[] = [
    { id: uuidv4(), title: "Integration by Parts", content: "Key formula: ∫u dv = uv - ∫v du\n\nCommon choices:\n- u = polynomial, dv = exponential/trig\n- LIATE rule: Log, Inverse trig, Algebraic, Trig, Exponential", subjectId: subjects[0].id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: uuidv4(), title: "Big O Notation", content: "O(1) - Constant\nO(log n) - Logarithmic\nO(n) - Linear\nO(n log n) - Linearithmic\nO(n²) - Quadratic\nO(2^n) - Exponential", subjectId: subjects[1].id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: uuidv4(), title: "Newton's Laws", content: "1. An object remains at rest or in uniform motion unless acted upon.\n2. F = ma\n3. For every action there is an equal and opposite reaction.", subjectId: subjects[2].id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const sessions: StudySession[] = [
    { id: uuidv4(), subjectId: subjects[0].id, duration: 50, startedAt: new Date(Date.now() - 86400000).toISOString(), endedAt: new Date(Date.now() - 86400000 + 3000000).toISOString(), notes: "Reviewed derivatives" },
    { id: uuidv4(), subjectId: subjects[1].id, duration: 75, startedAt: new Date(Date.now() - 172800000).toISOString(), endedAt: new Date(Date.now() - 172800000 + 4500000).toISOString(), notes: "Binary trees" },
    { id: uuidv4(), subjectId: subjects[2].id, duration: 45, startedAt: new Date(Date.now() - 259200000).toISOString(), endedAt: new Date(Date.now() - 259200000 + 2700000).toISOString(), notes: "Chapter 11" },
    { id: uuidv4(), subjectId: subjects[0].id, duration: 60, startedAt: new Date(Date.now() - 345600000).toISOString(), endedAt: new Date(Date.now() - 345600000 + 3600000).toISOString(), notes: "Integration techniques" },
    { id: uuidv4(), subjectId: subjects[1].id, duration: 90, startedAt: new Date(Date.now() - 432000000).toISOString(), endedAt: new Date(Date.now() - 432000000 + 5400000).toISOString(), notes: "Graph algorithms" },
  ];

  const goals: Goal[] = [
    { id: uuidv4(), title: "Math Mastery", targetHours: 20, currentHours: 12.5, subjectId: subjects[0].id, deadline: new Date(Date.now() + 1209600000).toISOString(), createdAt: new Date().toISOString() },
    { id: uuidv4(), title: "CS Fundamentals", targetHours: 30, currentHours: 8, subjectId: subjects[1].id, deadline: new Date(Date.now() + 1209600000).toISOString(), createdAt: new Date().toISOString() },
  ];

  return { subjects, tasks, notes, sessions, goals, voiceNotes: [], chatHistory: [], gameScores: [], settings: defaultSettings };
}

function normalizeAppData(parsed: Partial<AppData> | null | undefined): AppData {
  const demo = createDemoData();
  const normalized = {
    ...demo,
    ...parsed,
    voiceNotes: parsed?.voiceNotes || [],
    chatHistory: parsed?.chatHistory || [],
    gameScores: parsed?.gameScores || [],
    settings: { ...defaultSettings, ...parsed?.settings },
  } as AppData;

  return normalized;
}

function readStoredData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return normalizeAppData(parsed);
    }
  } catch {
    // ignore
  }

  const demo = createDemoData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
  return demo;
}

export function getData(): AppData {
  if (cachedData) {
    return cachedData;
  }

  cachedData = readStoredData();
  return cachedData;
}

export function saveData(data: AppData): void {
  cachedData = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  void syncToApi();
}

export async function initializeAppData(): Promise<AppData> {
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const remoteData = await fetchFromApi();
      if (remoteData) {
        cachedData = remoteData;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(remoteData));
        return remoteData;
      }
    } catch {
      // fall back to local storage
    }

    const fallback = getData();
    if (!localStorage.getItem(STORAGE_KEY)) {
      saveData(fallback);
    }
    return fallback;
  })();

  try {
    return await initPromise;
  } finally {
    initPromise = null;
  }
}

export function exportData(): string {
  return JSON.stringify(getData(), null, 2);
}

export function importData(json: string): boolean {
  try {
    const parsed = JSON.parse(json);
    if (parsed.subjects && parsed.tasks) {
      localStorage.setItem(STORAGE_KEY, json);
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function useAppData() {
  const data = getData();
  return {
    data,
    save: (updated: AppData) => saveData(updated),
  };
}

function toApiPayload(data: AppData) {
  return {
    subjects: data.subjects,
    tasks: data.tasks,
    notes: data.notes,
    study_sessions: data.sessions,
    goals: data.goals,
    voice_notes: data.voiceNotes,
    chat_messages: data.chatHistory,
    game_scores: data.gameScores,
    settings: {
      pomodoroDuration: data.settings.pomodoroDuration,
      shortBreakDuration: data.settings.shortBreakDuration,
      longBreakDuration: data.settings.longBreakDuration,
      longBreakInterval: data.settings.longBreakInterval,
      theme: data.settings.theme,
      aiPersonality: data.settings.aiPersonality,
    },
  };
}

function fromApiPayload(data: any): AppData {
  return {
    subjects: (data.subjects || []).map((s: any) => ({
      id: s.id,
      name: s.name,
      color: s.color,
      description: s.description,
      createdAt: s.createdAt || s.created_at,
    })),
    tasks: (data.tasks || []).map((t: any) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      subjectId: t.subjectId || t.subject_id,
      priority: t.priority,
      status: t.status,
      dueDate: t.dueDate || t.due_date,
      createdAt: t.createdAt || t.created_at,
      completedAt: t.completedAt || t.completed_at,
    })),
    notes: (data.notes || []).map((n: any) => ({
      id: n.id,
      title: n.title,
      content: n.content,
      subjectId: n.subjectId || n.subject_id,
      createdAt: n.createdAt || n.created_at,
      updatedAt: n.updatedAt || n.updated_at,
    })),
    sessions: (data.study_sessions || []).map((s: any) => ({
      id: s.id,
      subjectId: s.subjectId || s.subject_id,
      duration: s.duration,
      startedAt: s.startedAt || s.started_at,
      endedAt: s.endedAt || s.ended_at,
      notes: s.notes,
    })),
    goals: (data.goals || []).map((g: any) => ({
      id: g.id,
      title: g.title,
      targetHours: g.targetHours || g.target_hours,
      currentHours: g.currentHours || g.current_hours,
      subjectId: g.subjectId || g.subject_id,
      deadline: g.deadline,
      createdAt: g.createdAt || g.created_at,
    })),
    voiceNotes: (data.voice_notes || []).map((v: any) => ({
      id: v.id,
      title: v.title,
      transcript: v.transcript,
      subjectId: v.subjectId || v.subject_id,
      duration: v.duration,
      createdAt: v.createdAt || v.created_at,
    })),
    chatHistory: (data.chat_messages || []).map((c: any) => ({
      id: c.id,
      role: c.role,
      content: c.content,
      timestamp: c.timestamp,
    })),
    gameScores: (data.game_scores || []).map((g: any) => ({
      id: g.id,
      game: g.game,
      score: g.score,
      total: g.total,
      subjectId: g.subjectId || g.subject_id,
      playedAt: g.playedAt || g.played_at,
    })),
    settings: {
      pomodoroDuration: Number(data.settings?.pomodoroDuration ?? data.settings?.pomodoro_duration ?? 25),
      shortBreakDuration: Number(data.settings?.shortBreakDuration ?? data.settings?.short_break_duration ?? 5),
      longBreakDuration: Number(data.settings?.longBreakDuration ?? data.settings?.long_break_duration ?? 15),
      longBreakInterval: Number(data.settings?.longBreakInterval ?? data.settings?.long_break_interval ?? 4),
      theme: data.settings?.theme || "light",
      aiPersonality: data.settings?.aiPersonality || "encouraging",
    },
  };
}

let apiBase = "http://localhost:3001/api";

export function setApiBase(url: string) {
  apiBase = url;
}

export async function syncToApi(): Promise<boolean> {
  try {
    const data = getData();
    const res = await fetch(`${apiBase}/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toApiPayload(data)),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchFromApi(): Promise<AppData | null> {
  try {
    const res = await fetch(`${apiBase}/export`);
    if (!res.ok) return null;
    const data = await res.json();
    const appData = fromApiPayload(data);
    saveData(appData);
    return appData;
  } catch {
    return null;
  }
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${apiBase}/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}
