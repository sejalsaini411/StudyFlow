import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, Bot, Trash2, Zap, BookOpen, CalendarDays, Lightbulb, Flame, BarChart3, X, Loader2 } from "lucide-react";
import { getData, saveData } from "../store";
import { generateAIResponse, createMessage } from "../lib/ai-engine";
import type { ChatMessage } from "../types";

function renderMarkdown(text: string): React.JSX.Element {
  const lines = text.split("\n");
  const elements: React.JSX.Element[] = [];
  let key = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === "") { elements.push(<br key={key++} />); continue; }
    const parts: (string | React.JSX.Element)[] = [];
    let current = trimmed;
    let partKey = 0;
    while (true) {
      const start = current.indexOf("**");
      if (start === -1) { parts.push(current); break; }
      const end = current.indexOf("**", start + 2);
      if (end === -1) { parts.push(current); break; }
      parts.push(current.slice(0, start));
      parts.push(<strong key={`b-${key}-${partKey++}`} className="font-extrabold text-text-primary">{current.slice(start + 2, end)}</strong>);
      current = current.slice(end + 2);
    }
    elements.push(<p key={key++} className="mb-1 leading-relaxed">{parts}</p>);
  }
  return <>{elements}</>;
}

const SUGGESTIONS = [
  { icon: Zap, text: "Give me a quiz!" },
  { icon: Lightbulb, text: "Study tips" },
  { icon: CalendarDays, text: "Make a schedule" },
  { icon: Flame, text: "Motivate me" },
  { icon: BookOpen, text: "Explain a concept" },
  { icon: BarChart3, text: "How am I doing?" },
];

export default function AIBuddy() {
  const [data, setData] = useState(getData);
  const [messages, setMessages] = useState<ChatMessage[]>(data.chatHistory || []);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    const userMsg = createMessage("user", text.trim());
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsTyping(true);
    await new Promise((r) => setTimeout(r, 600 + Math.random() * 800));
    const response = generateAIResponse(text.trim(), data);
    const aiMsg = createMessage("assistant", response);
    const finalMessages = [...updatedMessages, aiMsg];
    setMessages(finalMessages);
    setIsTyping(false);
    const updated = { ...data, chatHistory: finalMessages };
    saveData(updated);
    setData(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(input); } };
  const clearChat = () => { setMessages([]); const updated = { ...data, chatHistory: [] }; saveData(updated); setData(updated); };

  return (
    <div className="flex h-[calc(100dvh-8rem)] flex-col lg:h-[calc(100dvh-6rem)] relative">
      <div className="absolute -top-4 -right-4 text-3xl opacity-[0.06] animate-float-slow pointer-events-none">🤖</div>
      <div className="absolute top-20 -left-8 text-2xl opacity-[0.05] animate-float pointer-events-none">✨</div>

      <div className="mb-4 flex items-center justify-between animate-fade-in-up">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-300 to-lavender-400 shadow-soft">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-text-primary">AI Study Buddy</h1>
            <p className="text-xs font-bold text-text-muted">Your cute study companion ✨</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="rounded-2xl p-2 text-text-muted hover:bg-blush-50 hover:text-blush-600 transition-all border border-white/60 bg-white/50">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col overflow-hidden rounded-3xl glass-card shadow-soft">
        <div className="flex-1 overflow-y-auto px-4 py-4 lg:px-6 scrollbar-pastel">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-lavender-200 to-blush-200 shadow-soft-lg animate-float-slow">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-xl font-extrabold text-text-primary">Your AI Study Buddy is here!</h3>
              <p className="mt-1 max-w-md text-sm font-semibold text-text-muted">I can quiz you, give tips, plan your schedule, or cheer you on! 🌟</p>
              <div className="mt-6 flex max-w-lg flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} onClick={() => handleSend(s.text)} className="chip-pastel bg-white/80 hover:bg-lavender-50 hover:text-lavender-600 hover:border-lavender-200 transition-all hover:scale-105 shadow-soft">
                    <s.icon className="h-3.5 w-3.5" /> {s.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl shadow-soft ${msg.role === "user" ? "bg-gradient-to-br from-sky-300 to-sky-400" : "bg-gradient-to-br from-lavender-200 to-blush-200"}`}>
                    {msg.role === "user" ? <User className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-white" />}
                  </div>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-soft ${msg.role === "user" ? "bg-gradient-to-br from-lavender-300 to-lavender-400 text-white" : "glass-card"}`}>
                    {msg.role === "assistant" ? renderMarkdown(msg.content) : msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-200 to-blush-200 shadow-soft">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex items-center gap-1 rounded-2xl glass-card px-4 py-3">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-lavender-400" style={{ animationDelay: "0ms" }} />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-blush-400" style={{ animationDelay: "150ms" }} />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-sky-400" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
        <div className="border-t border-white/40 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Ask me anything..." className="input-pastel pr-10" disabled={isTyping} />
              {input && <button onClick={() => setInput("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"><X className="h-4 w-4" /></button>}
            </div>
            <button onClick={() => handleSend(input)} disabled={!input.trim() || isTyping} className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-300 to-lavender-400 text-white shadow-soft transition-all hover:scale-110 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100">
              {isTyping ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
