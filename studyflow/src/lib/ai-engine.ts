import { getData } from "../store";
import type { AppData, ChatMessage } from "../types";

interface ParsedIntent {
  type: "greeting" | "quiz" | "tip" | "schedule" | "motivation" | "explain" | "help" | "general";
  subject?: string;
  topic?: string;
}

function parseIntent(message: string): ParsedIntent {
  const lower = message.toLowerCase();
  const data = getData();

  const matchedSubject = data.subjects.find((s) =>
    lower.includes(s.name.toLowerCase())
  );

  if (lower.match(/^(hi|hello|hey|yo|sup|howdy)/)) {
    return { type: "greeting" };
  }

  if (
    lower.includes("quiz") ||
    lower.includes("test") ||
    lower.includes("question") ||
    lower.includes("practice")
  ) {
    return { type: "quiz", subject: matchedSubject?.name, topic: matchedSubject?.name };
  }

  if (
    lower.includes("tip") ||
    lower.includes("advice") ||
    lower.includes("suggest") ||
    lower.includes("how to")
  ) {
    return { type: "tip" };
  }

  if (
    lower.includes("schedule") ||
    lower.includes("plan") ||
    lower.includes("routine") ||
    lower.includes("when should")
  ) {
    return { type: "schedule" };
  }

  if (
    lower.includes("motivate") ||
    lower.includes("encourage") ||
    lower.includes("stressed") ||
    lower.includes("tired") ||
    lower.includes("burnout")
  ) {
    return { type: "motivation" };
  }

  if (
    lower.includes("explain") ||
    lower.includes("what is") ||
    lower.includes("how does") ||
    lower.includes("meaning of")
  ) {
    return { type: "explain", subject: matchedSubject?.name, topic: message };
  }

  if (lower.includes("help") || lower.includes("what can you do")) {
    return { type: "help" };
  }

  return { type: "general" };
}

const ENCOURAGEMENTS = [
  "You've got this! Every minute of focused study is a step closer to your goals. 🚀",
  "Remember: progress, not perfection. Keep pushing forward! 💪",
  "The fact that you're here studying already puts you ahead of the pack. Stay consistent! ✨",
  "Breaks are part of the process. Rest well, then come back stronger. 🌱",
  "Your future self will thank you for the effort you're putting in today. 🎯",
  "Studying is like compound interest — small consistent efforts create massive results. 📈",
  "Don't compare your chapter 1 to someone else's chapter 20. Focus on your own journey. 🌟",
  "When things get tough, remember why you started. Your goals are worth it! 🔥",
];

const STUDY_TIPS = [
  "Try the **Pomodoro Technique**: 25 minutes focused study, 5 minutes break. Repeat 4 times, then take a longer break.",
  "Use **active recall** — close your notes and try to explain what you learned from memory. This strengthens neural pathways.",
  "**Spaced repetition** is scientifically proven to boost retention. Review material at increasing intervals (1 day, 3 days, 1 week, 1 month).",
  "Teach what you learned to an imaginary student (or your AI buddy!). If you can explain it simply, you truly understand it. 🎓",
  "Create **mind maps** to connect concepts visually. Our brains remember images better than text.",
  "Study the hardest material when your energy is highest — usually in the morning for most people.",
  "Sleep is when your brain consolidates memories. Aim for 7-8 hours, especially before exams. 😴",
  "Use the **Feynman Technique**: choose a concept, explain it simply, identify gaps, review, and simplify further.",
  "Mix up your study subjects (interleaving) rather than cramming one topic. This improves problem-solving flexibility.",
  "Write notes by hand when possible — it engages more of your brain than typing.",
];

function generateQuiz(data: AppData, subjectName?: string): string {
  const notes = subjectName
    ? data.notes.filter((n) => {
        const sub = data.subjects.find((s) => s.id === n.subjectId);
        return sub?.name.toLowerCase() === subjectName.toLowerCase();
      })
    : data.notes;

  if (notes.length === 0) {
    return `I don't see any notes${subjectName ? ` for **${subjectName}**` : ""} yet. Add some notes first, and I'll generate quizzes from them! 📝`;
  }

  const note = notes[Math.floor(Math.random() * notes.length)];
  const subject = data.subjects.find((s) => s.id === note.subjectId);
  const lines = note.content
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 10 && !l.startsWith("-"));

  if (lines.length === 0) {
    return `Here's a quick quiz based on your note **"${note.title}"** (${subject ? `from **${subject.name}**` : ""}):

**Question:** What is the main topic of the note "${note.title}"?

**Answer:** ${note.content.slice(0, 120)}... 💡`;
  }

  const line = lines[Math.floor(Math.random() * lines.length)];
  const words = line.split(/\s+/).filter((w) => w.length > 3);
  if (words.length < 3) {
    return `Here's a quick quiz based on your note **"${note.title}"** (${subject ? `from **${subject.name}**` : ""}):

**Question:** What does this note say about "${note.title}"?

**Answer:** ${line.slice(0, 200)} 💡`;
  }

  const blankWord = words[Math.floor(Math.random() * words.length)];
  const blanked = line.replace(blankWord, "_______");

  return `🎓 **Quiz Time!** (from your note **"${note.title}"**${subject ? ` — ${subject.name}` : ""})

**Fill in the blank:**
> "${blanked}"

**Answer:** **${blankWord}**

Want another one? Just ask! 😊`;
}

function generateSchedule(data: AppData): string {
  const pending = data.tasks.filter((t) => t.status !== "done").length;
  const high = data.tasks.filter((t) => t.status !== "done" && t.priority === "high").length;
  const sessions = data.sessions.length;
  const subjects = data.subjects.length;

  let schedule = "📅 **Your Study Schedule Suggestion:**\n\n";

  if (high > 0) {
    schedule += `**Priority 1:** Tackle your **${high} high-priority task${high > 1 ? "s" : ""}** first. Start with the most urgent one.\n\n`;
  }

  if (pending > 0) {
    schedule += `You have **${pending} pending tasks** total. Spread them across your week:\n`;
    schedule += `- **Monday**: Review and plan the week\n`;
    schedule += `- **Tuesday-Thursday**: Deep work sessions (use Pomodoro)\n`;
    schedule += `- **Friday**: Review what you learned this week\n`;
    schedule += `- **Weekend**: Catch up on anything missed\n\n`;
  }

  if (subjects > 0) {
    schedule += `Rotate between your **${subjects} subjects** to avoid mental fatigue. Don't study the same topic for more than 2 hours straight.\n\n`;
  }

  if (sessions < 5) {
    schedule += "💡 You've only had a few study sessions. Try building a daily habit — even 25 minutes counts!\n";
  } else {
    schedule += "🔥 Great study momentum! Keep up the consistency.\n";
  }

  return schedule;
}

function explainConcept(data: AppData, topic: string): string {
  const subjects = data.subjects;
  const matched = subjects.find((s) =>
    topic.toLowerCase().includes(s.name.toLowerCase())
  );

  const notes = data.notes.filter((n) =>
    topic.toLowerCase().includes(n.title.toLowerCase()) ||
    n.content.toLowerCase().includes(topic.toLowerCase().slice(0, 30))
  );

  if (notes.length > 0) {
    const note = notes[0];
    return `🧠 Based on your note **"${note.title}"**, here's what I found:\n\n${note.content.slice(0, 500)}${note.content.length > 500 ? "..." : ""}\n\nDoes this help? I can also search for more related notes or explain a specific concept in simpler terms!`;
  }

  if (matched) {
    return `📚 **${matched.name}** is one of your active subjects!\n\nYou have **${data.tasks.filter((t) => t.subjectId === matched.id).length} tasks** and **${data.notes.filter((n) => n.subjectId === matched.id).length} notes** for this subject.\n\nWhat specific topic in ${matched.name} would you like me to explain? I can also generate a quiz or suggest a study plan!`;
  }

  return `🤔 I don't have specific notes on "${topic.slice(0, 40)}..." yet. Try adding some notes about this topic, or ask me to explain a concept from one of your subjects: **${subjects.map((s) => s.name).join(", ")}**!`;
}

function generateGreeting(data: AppData): string {
  const pending = data.tasks.filter((t) => t.status !== "done").length;
  const totalStudy = data.sessions.reduce((s, ses) => s + ses.duration, 0);
  const hours = Math.floor(totalStudy / 60);

  let greeting = `👋 **Hey there!** I'm your AI Study Buddy, and I'm ready to help you crush your study goals!\n\n`;

  if (hours > 0) {
    greeting += `You've already logged **${hours} hour${hours !== 1 ? "s" : ""}** of study time — impressive! 🎉\n\n`;
  }

  if (pending > 0) {
    greeting += `You have **${pending} tasks** on your plate. Let's tackle them together! 💪\n\n`;
  }

  greeting += "**Here's what I can do for you:**\n";
  greeting += "• 🎓 Generate quizzes from your notes\n";
  greeting += "• 💡 Share study tips & techniques\n";
  greeting += "• 📅 Create a study schedule\n";
  greeting += "• 🧠 Explain concepts from your subjects\n";
  greeting += "• 🔥 Give you a motivational boost\n\n";
  greeting += "What would you like to work on today?";

  return greeting;
}

export function generateAIResponse(userMessage: string, data: AppData): string {
  const intent = parseIntent(userMessage);

  switch (intent.type) {
    case "greeting":
      return generateGreeting(data);

    case "quiz":
      return generateQuiz(data, intent.subject);

    case "tip":
      return `💡 **Study Tip:**\n\n${STUDY_TIPS[Math.floor(Math.random() * STUDY_TIPS.length)]}\n\nWant another tip? Just ask!`;

    case "schedule":
      return generateSchedule(data);

    case "motivation":
      return ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];

    case "explain":
      return explainConcept(data, intent.topic || userMessage);

    case "help":
      return `🤖 **I'm your AI Study Buddy!** Here's everything I can do:\n\n**🎓 Quizzes** — Say "quiz me on Physics" or just "give me a quiz"\n**💡 Study Tips** — Ask "study tips" or "how to focus"\n**📅 Schedule** — Say "make a schedule" or "plan my week"\n**🧠 Explain** — Ask about any concept or subject\n**🔥 Motivation** — Say "motivate me" or "I'm stressed"\n**📊 Stats** — Ask "how am I doing?"\n\nI can also answer general study questions! What can I help with?`;

    case "general":
      if (userMessage.toLowerCase().includes("how am i doing") || userMessage.toLowerCase().includes("stats")) {
        const totalStudy = data.sessions.reduce((s, ses) => s + ses.duration, 0);
        const completed = data.tasks.filter((t) => t.status === "done").length;
        const total = data.tasks.length;
        return `📊 **Your Study Stats:**\n\n• **Total Study Time:** ${Math.floor(totalStudy / 60)}h ${totalStudy % 60}m\n• **Tasks Completed:** ${completed}/${total} (${total > 0 ? Math.round((completed / total) * 100) : 0}%)\n• **Subjects:** ${data.subjects.length}\n• **Notes:** ${data.notes.length}\n• **Sessions:** ${data.sessions.length}\n\n${total > 0 && completed === total ? "🎉 All tasks done! You're on fire!" : completed > total / 2 ? "🔥 Solid progress! Keep going!" : "💪 You've got this! Let's knock out some tasks!"}`;
      }
      return `🤔 Hmm, I'm not sure I understood that perfectly.\n\nHere are some things I can help with:\n\n• **"Give me a quiz"** — Test your knowledge\n• **"Study tips"** — Get proven techniques\n• **"Make a schedule"** — Plan your week\n• **"Motivate me"** — Get a pep talk\n• **"Explain [topic]"** — Break down concepts\n• **"How am I doing?"** — See your stats\n\nOr just ask me anything study-related! 📚`;

    default:
      return `I'm here to help! Try asking for a quiz, study tips, a schedule, or motivation. 😊`;
  }
}

export function createMessage(role: "user" | "assistant", content: string): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    role,
    content,
    timestamp: new Date().toISOString(),
  };
}
