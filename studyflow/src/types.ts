export interface VoiceNote {
  id: string;
  title: string;
  transcript: string;
  subjectId: string | null;
  createdAt: string;
  duration: number; // recording duration in seconds
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface GameScore {
  id: string;
  game: "flashcard" | "scramble" | "speed" | "matching";
  score: number;
  total: number;
  subjectId: string | null;
  playedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  description?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  subjectId: string | null;
  priority: "low" | "medium" | "high";
  status: "todo" | "in-progress" | "done";
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subjectId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudySession {
  id: string;
  subjectId: string | null;
  duration: number; // in minutes
  startedAt: string;
  endedAt: string | null;
  notes?: string;
}

export interface Goal {
  id: string;
  title: string;
  targetHours: number;
  currentHours: number;
  subjectId: string | null;
  deadline: string | null;
  createdAt: string;
}

export interface AppSettings {
  pomodoroDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number;
  theme: "light" | "dark" | "system";
  aiPersonality: "encouraging" | "strict" | "friendly" | "academic";
}

export interface AppData {
  subjects: Subject[];
  tasks: Task[];
  notes: Note[];
  sessions: StudySession[];
  goals: Goal[];
  voiceNotes: VoiceNote[];
  chatHistory: ChatMessage[];
  gameScores: GameScore[];
  settings: AppSettings;
}
