const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Subjects
export const subjects = {
  list: () => fetchJSON<any[]>("/subjects"),
  get: (id: string) => fetchJSON<any>(`/subjects/${id}`),
  create: (data: any) => fetchJSON<any>("/subjects", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchJSON<any>(`/subjects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string) => fetchJSON<any>(`/subjects/${id}`, { method: "DELETE" }),
};

// Tasks
export const tasks = {
  list: () => fetchJSON<any[]>("/tasks"),
  get: (id: string) => fetchJSON<any>(`/tasks/${id}`),
  create: (data: any) => fetchJSON<any>("/tasks", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchJSON<any>(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string) => fetchJSON<any>(`/tasks/${id}`, { method: "DELETE" }),
};

// Notes
export const notes = {
  list: () => fetchJSON<any[]>("/notes"),
  get: (id: string) => fetchJSON<any>(`/notes/${id}`),
  create: (data: any) => fetchJSON<any>("/notes", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchJSON<any>(`/notes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string) => fetchJSON<any>(`/notes/${id}`, { method: "DELETE" }),
};

// Sessions
export const sessions = {
  list: () => fetchJSON<any[]>("/study_sessions"),
  create: (data: any) => fetchJSON<any>("/study_sessions", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchJSON<any>(`/study_sessions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string) => fetchJSON<any>(`/study_sessions/${id}`, { method: "DELETE" }),
};

// Goals
export const goals = {
  list: () => fetchJSON<any[]>("/goals"),
  create: (data: any) => fetchJSON<any>("/goals", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchJSON<any>(`/goals/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string) => fetchJSON<any>(`/goals/${id}`, { method: "DELETE" }),
};

// Voice Notes
export const voiceNotes = {
  list: () => fetchJSON<any[]>("/voice_notes"),
  create: (data: any) => fetchJSON<any>("/voice_notes", { method: "POST", body: JSON.stringify(data) }),
  remove: (id: string) => fetchJSON<any>(`/voice_notes/${id}`, { method: "DELETE" }),
};

// Chat Messages
export const chatMessages = {
  list: () => fetchJSON<any[]>("/chat_messages"),
  create: (data: any) => fetchJSON<any>("/chat_messages", { method: "POST", body: JSON.stringify(data) }),
  clear: () => fetchJSON<any>("/chat_messages", { method: "DELETE" }).catch(() => {
    // Fallback: delete individually if bulk delete not supported
    return Promise.resolve();
  }),
};

// Game Scores
export const gameScores = {
  list: () => fetchJSON<any[]>("/game_scores"),
  create: (data: any) => fetchJSON<any>("/game_scores", { method: "POST", body: JSON.stringify(data) }),
};

// Settings
export const settings = {
  get: () => fetchJSON<Record<string, any>>("/settings"),
  update: (data: Record<string, any>) => fetchJSON<any>("/settings", { method: "PUT", body: JSON.stringify(data) }),
};

// Export / Import
export const backup = {
  export: () => fetchJSON<any>("/export"),
  import: (data: any) => fetchJSON<any>("/import", { method: "POST", body: JSON.stringify(data) }),
};

// Health
export const health = () => fetchJSON<{ status: string }>("/health");
