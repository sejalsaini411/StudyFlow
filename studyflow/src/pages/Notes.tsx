import { useState, useMemo, useEffect, useRef } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  FileText,
  Clock,
  X,
  Mic,
  MicOff,
} from "lucide-react";
import { getData, saveData } from "../store";
import type { Note } from "../types";

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

export default function Notes() {
  const [data, setData] = useState(getData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [form, setForm] = useState({ title: "", content: "", subjectId: "" });
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [speechError, setSpeechError] = useState("");
  const [speechSupported, setSpeechSupported] = useState<boolean | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const transcriptBufferRef = useRef("");

  const notes = useMemo(() => {
    return data.notes
      .filter((n) => {
        if (subjectFilter !== "all" && n.subjectId !== subjectFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [data, search, subjectFilter]);

  const getSubject = (id: string | null) => data.subjects.find((s) => s.id === id);

  const openCreate = () => {
    setEditingNote(null);
    setForm({ title: "", content: "", subjectId: data.subjects[0]?.id || "" });
    setSelectedNote(null);
    setIsModalOpen(true);
  };

  const openEdit = (note: Note) => {
    setEditingNote(note);
    setForm({ title: note.title, content: note.content, subjectId: note.subjectId || "" });
    setSelectedNote(null);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const updated = { ...data, notes: data.notes.filter((n) => n.id !== id) };
    saveData(updated);
    setData(updated);
    if (selectedNote?.id === id) setSelectedNote(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const updated = { ...data };
    if (editingNote) {
      updated.notes = updated.notes.map((n) =>
        n.id === editingNote.id ? { ...n, title: form.title.trim(), content: form.content, subjectId: form.subjectId || null, updatedAt: new Date().toISOString() } : n
      );
    } else {
      const newNote: Note = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: form.title.trim(),
        content: form.content,
        subjectId: form.subjectId || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      updated.notes = [newNote, ...updated.notes];
    }
    saveData(updated);
    setData(updated);
    setIsModalOpen(false);
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setSpeechSupported(!!SpeechRecognition);
  }, []);

  const startVoiceRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { setSpeechError("Speech recognition is not supported in your browser."); return; }
    setSpeechError(""); setVoiceTranscript(""); transcriptBufferRef.current = ""; setIsRecording(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = true; recognition.interimResults = true; recognition.lang = "en-US";
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = transcriptBufferRef.current;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) { transcript += result[0].transcript + " "; transcriptBufferRef.current = transcript; }
      }
      setVoiceTranscript(transcript + (event.results[event.results.length - 1]?.[0]?.transcript || ""));
    };
    recognition.onerror = (event: SpeechRecognitionErrorEvent) => { if (event.error !== "aborted") setSpeechError(`Error: ${event.error}. Try again.`); setIsRecording(false); };
    recognition.onend = () => { setIsRecording(false); recognitionRef.current = null; };
    recognitionRef.current = recognition; recognition.start();
  };

  const stopVoiceRecording = () => { recognitionRef.current?.stop(); setIsRecording(false); };

  const saveVoiceNote = () => {
    const title = voiceTranscript.trim().split(/[.!?]/)[0].slice(0, 60) || "Voice Note";
    const content = voiceTranscript.trim();
    if (!content) return;
    const newNote: Note = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: title + (title.length >= 60 ? "..." : ""), content, subjectId: form.subjectId || null,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    const updated = { ...data, notes: [newNote, ...data.notes] };
    saveData(updated); setData(updated); setVoiceTranscript(""); setSpeechError("");
  };

  return (
    <div className="space-y-6 relative">
      <div className="absolute -top-4 -right-4 text-3xl opacity-[0.06] animate-float-slow pointer-events-none">📝</div>
      <div className="absolute top-20 -left-8 text-2xl opacity-[0.05] animate-float pointer-events-none">💭</div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary flex items-center gap-2">
            My Notes <span className="text-2xl">📝</span>
          </h1>
          <p className="text-sm font-semibold text-text-muted">Capture your thoughts and study materials ✨</p>
        </div>
        <div className="flex gap-2">
          {speechSupported !== false && (
            <button onClick={startVoiceRecording} className="btn-pastel inline-flex items-center gap-2 text-blush-500 hover:text-blush-600">
              <Mic className="h-4 w-4" /> Voice Note
            </button>
          )}
          <button onClick={openCreate} className="btn-primary inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> New Note
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center animate-fade-in-up stagger-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lavender-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notes... 🔍" className="input-pastel pl-10" />
        </div>
        <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="input-pastel w-auto">
          <option value="all">All Subjects</option>
          {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {selectedNote ? (
        <div className="glass-card animate-fade-in-up">
          <div className="flex items-center justify-between border-b border-white/40 px-5 py-4">
            <div>
              <h2 className="text-lg font-extrabold text-text-primary">{selectedNote.title}</h2>
              <div className="flex items-center gap-2 mt-1">
                {selectedNote.subjectId && (() => {
                  const s = getSubject(selectedNote.subjectId);
                  return s ? (
                    <span className="chip-pastel bg-white/60 text-text-secondary" style={{ borderColor: s.color + "30" }}>
                      <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} /> {s.name}
                    </span>
                  ) : null;
                })()}
                <span className="text-xs font-bold text-text-muted">
                  <Clock className="h-3 w-3 inline mr-1" />
                  {new Date(selectedNote.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => openEdit(selectedNote)} className="rounded-xl p-2 text-text-muted hover:bg-lavender-50 hover:text-lavender-600 transition-all">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => handleDelete(selectedNote.id)} className="rounded-xl p-2 text-text-muted hover:bg-blush-50 hover:text-blush-600 transition-all">
                <Trash2 className="h-4 w-4" />
              </button>
              <button onClick={() => setSelectedNote(null)} className="rounded-xl p-2 text-text-muted hover:bg-sky-50 hover:text-sky-600 transition-all">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="px-5 py-4">
            <pre className="whitespace-pre-wrap font-sans text-sm text-text-primary leading-relaxed bg-transparent p-0 border-0">{selectedNote.content}</pre>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in-up stagger-3">
          {notes.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center glass-card py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-lavender-200 to-sky-200 shadow-soft mb-4">
                <FileText className="h-10 w-10 text-lavender-500" />
              </div>
              <h3 className="text-lg font-extrabold text-text-primary">No notes yet</h3>
              <p className="text-sm font-semibold text-text-muted max-w-sm mt-1">Create your first note to start organizing your study materials! ✨</p>
            </div>
          ) : (
            notes.map((note) => {
              const subject = getSubject(note.subjectId);
              return (
                <div key={note.id} onClick={() => setSelectedNote(note)} className="glass-card-hover cursor-pointer p-5 group">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-lavender-400" />
                      <h3 className="font-extrabold text-text-primary line-clamp-1">{note.title}</h3>
                    </div>
                    <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                      <button onClick={(e) => { e.stopPropagation(); openEdit(note); }} className="rounded-xl p-1 text-text-muted hover:bg-lavender-50 hover:text-lavender-600 transition-all">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(note.id); }} className="rounded-xl p-1 text-text-muted hover:bg-blush-50 hover:text-blush-600 transition-all">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-text-muted line-clamp-3">{note.content}</p>
                  <div className="mt-3 flex items-center gap-2">
                    {subject && (
                      <span className="chip-pastel bg-white/60 text-text-secondary" style={{ borderColor: subject.color + "30" }}>
                        <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subject.color }} /> {subject.name}
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-text-muted flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(note.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg glass-card p-6 shadow-glass max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-text-primary">{editingNote ? "Edit Note" : "New Note"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-xl p-2 text-text-muted hover:bg-lavender-50 hover:text-text-primary transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Title *</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-pastel" placeholder="Note title" required />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Subject</label>
                <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="input-pastel">
                  <option value="">None</option>
                  {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-text-secondary mb-1">Content</label>
                <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-pastel" rows={8} placeholder="Write your notes here... 📝" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-pastel">Cancel</button>
                <button type="submit" className="btn-primary">{editingNote ? "Save" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Voice Recording Overlay */}
      {isRecording && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg glass-card p-6 shadow-glass">
            <div className="mb-4 text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blush-200 to-blush-300 mx-auto shadow-soft">
                <div className="relative">
                  <Mic className="h-8 w-8 text-white" />
                  <span className="absolute -top-0.5 -right-0.5 h-3 w-3 animate-pulse rounded-full bg-blush-500" />
                </div>
              </div>
              <h2 className="text-lg font-extrabold text-text-primary">Recording Voice Note</h2>
              <p className="text-sm font-semibold text-text-muted mt-1">Speak clearly — your words will be transcribed! 🎤</p>
            </div>
            {speechError && (
              <div className="mb-4 rounded-2xl bg-blush-50/80 px-4 py-3 text-sm font-bold text-blush-600">{speechError}</div>
            )}
            <div className="mb-4 rounded-2xl bg-white/50 p-4 min-h-[100px]">
              {voiceTranscript ? (
                <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">{voiceTranscript}</p>
              ) : (
                <div className="flex items-center justify-center gap-1 h-full">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-lavender-400" style={{ animationDelay: "0ms" }} />
                  <div className="h-2 w-2 animate-bounce rounded-full bg-blush-400" style={{ animationDelay: "150ms" }} />
                  <div className="h-2 w-2 animate-bounce rounded-full bg-sky-400" style={{ animationDelay: "300ms" }} />
                </div>
              )}
            </div>
            <div className="flex justify-center gap-3">
              <button onClick={stopVoiceRecording} className="btn-pastel inline-flex items-center gap-2">
                <MicOff className="h-4 w-4" /> Stop Recording
              </button>
              <button onClick={() => { stopVoiceRecording(); saveVoiceNote(); }} disabled={!voiceTranscript.trim()} className="btn-primary inline-flex items-center gap-2 disabled:opacity-40">
                <FileText className="h-4 w-4" /> Save Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
