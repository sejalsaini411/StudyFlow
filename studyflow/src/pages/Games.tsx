import { useState, useMemo, useCallback, useEffect } from "react";
import {
  Gamepad2,
  Trophy,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Zap,
  Brain,
  Puzzle,
  Timer,
  ArrowRight,
  Star,
  ChevronLeft,
  Target,
} from "lucide-react";
import { getData, saveData } from "../store";
import type { GameScore } from "../types";
import { cn } from "../lib/utils";

type GameType = "flashcard" | "scramble" | "speed" | "matching";

interface GameOption {
  id: GameType;
  label: string;
  description: string;
  icon: typeof Gamepad2;
  color: string;
  bgColor: string;
}

const GAMES: GameOption[] = [
  {
    id: "flashcard",
    label: "Flashcard Quiz",
    description: "Test yourself with questions from your notes",
    icon: Brain,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    id: "scramble",
    label: "Word Scramble",
    description: "Unscramble subject-related words before time runs out",
    icon: Puzzle,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    id: "speed",
    label: "Speed Challenge",
    description: "Answer as many questions as you can in 60 seconds",
    icon: Zap,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    id: "matching",
    label: "Subject Matcher",
    description: "Match concepts to their correct subjects",
    icon: Target,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
];

// =========================== FLASHCARD QUIZ ===========================
function FlashcardGame({ data, onScore }: { data: ReturnType<typeof getData>; onScore: (s: number, t: number) => void }) {
  const notes = data.notes;
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [shuffledNotes] = useState(() => {
    const arr = [...notes].sort(() => Math.random() - 0.5);
    return arr.slice(0, Math.min(10, arr.length));
  });

  const current = shuffledNotes[index];

  const handleAnswer = (correct: boolean) => {
    if (correct) setCorrectCount((c) => c + 1);
    else setWrongCount((c) => c + 1);

    if (index + 1 >= shuffledNotes.length) {
      const finalCorrect = correct ? correctCount + 1 : correctCount;
      setFinished(true);
      onScore(finalCorrect, shuffledNotes.length);
    } else {
      setIndex((i) => i + 1);
      setShowAnswer(false);
    }
  };

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Brain className="h-12 w-12 text-slate-300 mb-3" />
        <h3 className="text-lg font-semibold text-slate-900">No notes yet</h3>
        <p className="text-sm text-slate-500 mt-1">Add some notes to generate flashcards!</p>
      </div>
    );
  }

  if (finished) {
    const total = shuffledNotes.length;
    const percentage = Math.round((correctCount / total) * 100);
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-100">
          <Trophy className="h-10 w-10 text-blue-600" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900">Quiz Complete!</h3>
        <p className="mt-2 text-lg text-slate-600">
          You got <span className="font-bold text-blue-600">{correctCount}/{total}</span> correct
        </p>
        <div className="mt-3 text-sm text-slate-500">
          {percentage >= 80 ? "🏆 Amazing! You're mastering this material!" :
           percentage >= 60 ? "👍 Good job! Keep reviewing to improve." :
           "💪 Keep practicing! You'll get there."}
        </div>
        <div className="mt-6 flex gap-3">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" />
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>Card {index + 1} of {shuffledNotes.length}</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-emerald-600">
            <CheckCircle2 className="h-4 w-4" /> {correctCount}
          </span>
          <span className="flex items-center gap-1 text-red-600">
            <XCircle className="h-4 w-4" /> {wrongCount}
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-md">
        <div className="absolute left-0 top-0 h-1 w-full bg-slate-100">
          <div className="h-full bg-blue-500 transition-all" style={{ width: `${((index) / shuffledNotes.length) * 100}%` }} />
        </div>
        <div className="mb-4">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
            <Brain className="h-3 w-3" />
            Flashcard
          </span>
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-4">{current?.title}</h3>
        <p className="text-sm text-slate-500 mb-6">What do you remember about this topic?</p>

        {showAnswer ? (
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">{current?.content}</p>
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-xl border-2 border-dashed border-slate-200">
            <p className="text-sm text-slate-400">Think about the answer, then reveal it</p>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Reveal Answer
            </button>
          ) : (
            <>
              <button
                onClick={() => handleAnswer(false)}
                className="flex-1 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors"
              >
                <XCircle className="inline h-4 w-4 mr-1" />
                Didn't Know
              </button>
              <button
                onClick={() => handleAnswer(true)}
                className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
              >
                <CheckCircle2 className="inline h-4 w-4 mr-1" />
                Got It!
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// =========================== WORD SCRAMBLE ===========================
const SCRAMBLE_WORDS: Record<string, string[]> = {
  "Mathematics": ["algebra", "calculus", "geometry", "theorem", "equation", "integral", "derivative"],
  "Computer Science": ["algorithm", "binary", "compiler", "database", "framework", "recursion"],
  "Physics": ["momentum", "velocity", "acceleration", "entropy", "quantum", "relativity"],
  "History": ["revolution", "civilization", "empire", "democracy", "renaissance", "treaty"],
};

function ScrambleGame({ data, onScore }: { data: ReturnType<typeof getData>; onScore: (s: number, t: number) => void }) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [input, setInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(30);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<"idle" | "correct" | "wrong">("idle");

  const words = useMemo(() => {
    const all: { word: string; subject: string }[] = [];
    data.subjects.forEach((sub) => {
      const list = SCRAMBLE_WORDS[sub.name] || [sub.name.toLowerCase().split(" ").join("")];
      list.forEach((w) => all.push({ word: w, subject: sub.name }));
    });
    if (all.length === 0) {
      // Fallback words
      ["study", "focus", "learning", "knowledge", "education"].forEach((w) => all.push({ word: w, subject: "General" }));
    }
    return all.sort(() => Math.random() - 0.5).slice(0, 10);
  }, [data.subjects]);

  const current = words[round];
  const scrambled = useMemo(() => {
    if (!current) return "";
    const chars = current.word.split("");
    let shuffled = [...chars];
    // Ensure it's actually scrambled
    for (let i = 0; i < 10; i++) {
      shuffled.sort(() => Math.random() - 0.5);
      if (shuffled.join("") !== current.word) break;
    }
    return shuffled.join("").toUpperCase();
  }, [current]);

  useEffect(() => {
    if (finished || !current) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setFinished(true);
          onScore(score, words.length);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [finished, current, score, words.length, onScore]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !current) return;

    const correct = input.trim().toLowerCase() === current.word.toLowerCase();
    if (correct) {
      setScore((s) => s + 1);
      setFeedback("correct");
    } else {
      setFeedback("wrong");
    }

    setTimeout(() => {
      if (round + 1 >= words.length) {
        setFinished(true);
        onScore(correct ? score + 1 : score, words.length);
      } else {
        setRound((r) => r + 1);
        setInput("");
        setFeedback("idle");
      }
    }, 800);
  };

  if (finished) {
    const percentage = Math.round((score / words.length) * 100);
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
          <Trophy className="h-10 w-10 text-amber-600" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900">Game Over!</h3>
        <p className="mt-2 text-lg text-slate-600">
          Score: <span className="font-bold text-amber-600">{score}/{words.length}</span>
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {percentage >= 80 ? "🔥 Incredible word skills!" : percentage >= 50 ? "👍 Not bad!" : "🧠 Keep practicing!"}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-600"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>Word {round + 1} of {words.length}</span>
        <div className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-amber-500" />
          <span className={timeLeft <= 10 ? "text-red-600 font-bold" : ""}>{timeLeft}s</span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        <div className="mb-2">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">Subject</span>
          <p className="text-sm font-semibold text-slate-700">{current?.subject}</p>
        </div>

        <div className="my-8">
          <div className="flex justify-center gap-1">
            {scrambled.split("").map((char, i) => (
              <div
                key={i}
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-lg text-lg font-bold transition-all",
                  feedback === "correct" ? "bg-emerald-100 text-emerald-700" :
                  feedback === "wrong" ? "bg-red-100 text-red-700" :
                  "bg-amber-50 text-amber-700 border border-amber-200"
                )}
              >
                {char}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type the unscrambled word..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-center text-lg font-medium tracking-wide uppercase outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
            autoFocus
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-600 transition-colors"
          >
            Submit
          </button>
        </form>

        {feedback === "correct" && (
          <p className="mt-3 text-sm font-medium text-emerald-600">✅ Correct! +1 point</p>
        )}
        {feedback === "wrong" && (
          <p className="mt-3 text-sm font-medium text-red-600">❌ The word was: <strong>{current?.word}</strong></p>
        )}
      </div>
    </div>
  );
}

// =========================== SPEED CHALLENGE ===========================
function SpeedGame({ data, onScore }: { data: ReturnType<typeof getData>; onScore: (s: number, t: number) => void }) {
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [question, setQuestion] = useState<{ q: string; a: string; options: string[] } | null>(null);

  const questions = useMemo(() => {
    const qs: { q: string; a: string; options: string[] }[] = [];
    data.notes.forEach((note) => {
      const lines = note.content.split("\n").filter((l) => l.trim().length > 10);
      if (lines.length > 0) {
        const line = lines[0];
        const words = line.split(/\s+/).filter((w) => w.length > 3);
        if (words.length > 2) {
          const blankIdx = Math.floor(Math.random() * words.length);
          const blanked = words.map((w, i) => (i === blankIdx ? "_____" : w)).join(" ");
          const distractors = ["study", "learn", "focus", "practice", "review"].filter((d) => d !== words[blankIdx]);
          qs.push({
            q: `From "${note.title}": ${blanked}`,
            a: words[blankIdx],
            options: [words[blankIdx], ...distractors.slice(0, 3)].sort(() => Math.random() - 0.5),
          });
        }
      }
    });
    if (qs.length < 5) {
      // Fallback questions based on subjects
      data.subjects.forEach((sub) => {
        qs.push({
          q: `Which subject is this: "${sub.description || sub.name}"?`,
          a: sub.name,
          options: [...data.subjects.map((s) => s.name), "General Study"].slice(0, 4).sort(() => Math.random() - 0.5),
        });
      });
    }
    return qs.slice(0, 20);
  }, [data]);

  const [questionIndex, setQuestionIndex] = useState(0);

  useEffect(() => {
    if (finished) return;
    if (questions.length === 0) return;
    setQuestion(questions[0]);
  }, [questions, finished]);

  useEffect(() => {
    if (finished || questions.length === 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setFinished(true);
          onScore(score, questionIndex + 1);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [finished, questions.length, score, questionIndex, onScore]);

  const handleAnswer = (answer: string) => {
    if (!question || finished) return;
    const correct = answer.toLowerCase() === question.a.toLowerCase();
    if (correct) setScore((s) => s + 1);

    const nextIdx = questionIndex + 1;
    if (nextIdx >= questions.length) {
      setFinished(true);
      onScore(correct ? score + 1 : score, questions.length);
    } else {
      setQuestionIndex(nextIdx);
      setQuestion(questions[nextIdx]);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Zap className="h-12 w-12 text-slate-300 mb-3" />
        <h3 className="text-lg font-semibold text-slate-900">No questions available</h3>
        <p className="text-sm text-slate-500 mt-1">Add some notes or subjects to generate speed questions!</p>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round((score / (questionIndex + 1)) * 100);
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
          <Trophy className="h-10 w-10 text-emerald-600" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900">Time's Up!</h3>
        <p className="mt-2 text-lg text-slate-600">
          Score: <span className="font-bold text-emerald-600">{score}</span> correct in {questionIndex + 1} questions
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {percentage >= 80 ? "⚡ Lightning fast and accurate!" : percentage >= 50 ? "👍 Good speed!" : "💨 Speed will come with practice!"}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>Question {questionIndex + 1}</span>
        <div className="flex items-center gap-2">
          <Timer className={cn("h-4 w-4", timeLeft <= 10 ? "text-red-500" : "text-emerald-500")} />
          <span className={cn(timeLeft <= 10 ? "text-red-600 font-bold" : "")}>{timeLeft}s</span>
          <span className="ml-2 font-semibold text-emerald-600">Score: {score}</span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="absolute left-0 top-0 h-1 w-full bg-slate-100 rounded-t-2xl">
          <div
            className="h-full bg-emerald-500 rounded-t-2xl transition-all"
            style={{ width: `${(timeLeft / 60) * 100}%` }}
          />
        </div>
        <p className="mt-4 text-base font-medium text-slate-900">{question?.q}</p>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {question?.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(opt)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// =========================== SUBJECT MATCHER ===========================
function MatchingGame({ data, onScore }: { data: ReturnType<typeof getData>; onScore: (s: number, t: number) => void }) {
  const [pairs, setPairs] = useState<{ text: string; subject: string; matched: boolean }[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [matches, setMatches] = useState(0);

  useEffect(() => {
    const items: { text: string; subject: string }[] = [];
    data.notes.forEach((note) => {
      const sub = data.subjects.find((s) => s.id === note.subjectId);
      if (sub) {
        items.push({ text: note.title, subject: sub.name });
        const firstLine = note.content.split("\n")[0]?.slice(0, 60) || "";
        if (firstLine.length > 10) {
          items.push({ text: firstLine, subject: sub.name });
        }
      }
    });
    data.tasks.forEach((task) => {
      const sub = data.subjects.find((s) => s.id === task.subjectId);
      if (sub) {
        items.push({ text: task.title, subject: sub.name });
      }
    });

    if (items.length < 4) {
      data.subjects.forEach((sub) => {
        items.push({ text: sub.description || `Topics in ${sub.name}`, subject: sub.name });
        items.push({ text: sub.name, subject: sub.name });
      });
    }

    const selectedItems = items.slice(0, 8);
    const shuffled = selectedItems
      .map((item) => ({ ...item, matched: false }))
      .sort(() => Math.random() - 0.5);
    setPairs(shuffled);
  }, [data]);

  const uniqueSubjects = [...new Set(pairs.map((p) => p.subject))].slice(0, 4);

  const handleMatch = (subject: string) => {
    if (!selected || finished) return;

    const selectedPair = pairs.find((p) => p.text === selected && !p.matched);
    if (selectedPair && selectedPair.subject === subject) {
      setPairs((prev) =>
        prev.map((p) => (p.text === selected ? { ...p, matched: true } : p))
      );
      setScore((s) => s + 1);
      setMatches((m) => m + 1);
      const newMatches = matches + 1;
      if (newMatches >= pairs.filter((p) => !p.matched).length / 2) {
        setFinished(true);
        onScore(score + 1, pairs.length / 2);
      }
    }
    setSelected(null);
  };

  const pendingPairs = pairs.filter((p) => !p.matched);

  if (finished) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-purple-100">
          <Trophy className="h-10 w-10 text-purple-600" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900">All Matched!</h3>
        <p className="mt-2 text-lg text-slate-600">
          Score: <span className="font-bold text-purple-600">{score}/{pairs.length}</span>
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-700"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>Match items to subjects</span>
        <span className="font-semibold text-purple-600">Score: {score}</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Left: items to match */}
        <div className="space-y-2">
          {pendingPairs.map((pair, i) => (
            <button
              key={i}
              onClick={() => setSelected(pair.text)}
              className={cn(
                "w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-all",
                selected === pair.text
                  ? "border-purple-500 bg-purple-50 text-purple-700 ring-1 ring-purple-500"
                  : "border-slate-200 bg-white text-slate-700 hover:border-purple-300"
              )}
            >
              <span className="line-clamp-2">{pair.text}</span>
            </button>
          ))}
        </div>

        {/* Right: subjects */}
        <div className="space-y-2">
          {uniqueSubjects.map((sub) => {
            const subObj = data.subjects.find((s) => s.name === sub);
            return (
              <button
                key={sub}
                onClick={() => handleMatch(sub)}
                disabled={!selected}
                className={cn(
                  "w-full rounded-xl border px-3 py-2.5 text-sm font-medium transition-all",
                  !selected
                    ? "border-slate-100 bg-slate-50 text-slate-400 cursor-default"
                    : "border-slate-200 bg-white text-slate-700 hover:border-purple-300 hover:bg-purple-50"
                )}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: subObj?.color || "#94a3b8" }}
                  />
                  {sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {!selected && pendingPairs.length > 0 && (
        <p className="text-center text-sm text-slate-400">Select an item on the left, then match it to a subject on the right.</p>
      )}
    </div>
  );
}

// =========================== MAIN GAMES PAGE ===========================
export default function Games() {
  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [data, setData] = useState(getData);
  const [scores, setScores] = useState(data.gameScores || []);

  const handleScore = useCallback(
    (game: GameType, score: number, total: number) => {
      const newScore: GameScore = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        game,
        score,
        total,
        subjectId: null,
        playedAt: new Date().toISOString(),
      };
      const updatedScores = [newScore, ...scores].slice(0, 50);
      setScores(updatedScores);
      const updated = { ...data, gameScores: updatedScores };
      saveData(updated);
      setData(updated);
    },
    [scores, data]
  );

  const bestScores = useMemo(() => {
    const map = new Map<GameType, { score: number; total: number }>();
    scores.forEach((s) => {
      const pct = s.total > 0 ? s.score / s.total : 0;
      const existing = map.get(s.game);
      if (!existing || pct > existing.score / existing.total) {
        map.set(s.game, { score: s.score, total: s.total });
      }
    });
    return map;
  }, [scores]);

  const recentScores = scores.slice(0, 5);

  if (activeGame) {
    const gameInfo = GAMES.find((g) => g.id === activeGame)!;
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveGame(null)}
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Games
        </button>

        <div className="flex items-center gap-3">
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", gameInfo.bgColor)}>
            <gameInfo.icon className={cn("h-5 w-5", gameInfo.color)} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{gameInfo.label}</h2>
            <p className="text-xs text-slate-500">{gameInfo.description}</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {activeGame === "flashcard" && <FlashcardGame data={data} onScore={(s, t) => handleScore("flashcard", s, t)} />}
          {activeGame === "scramble" && <ScrambleGame data={data} onScore={(s, t) => handleScore("scramble", s, t)} />}
          {activeGame === "speed" && <SpeedGame data={data} onScore={(s, t) => handleScore("speed", s, t)} />}
          {activeGame === "matching" && <MatchingGame data={data} onScore={(s, t) => handleScore("matching", s, t)} />}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <Gamepad2 className="h-6 w-6 text-violet-500" />
          Study Games
        </h1>
        <p className="text-sm text-slate-500">
          Make learning fun with interactive games based on your study materials.
        </p>
      </div>

      {/* Game cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {GAMES.map((game) => {
          const best = bestScores.get(game.id);
          return (
            <button
              key={game.id}
              onClick={() => setActiveGame(game.id)}
              className="group relative rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:shadow-md hover:border-violet-300"
            >
              <div className={cn("mb-3 flex h-12 w-12 items-center justify-center rounded-xl transition-transform group-hover:scale-110", game.bgColor)}>
                <game.icon className={cn("h-6 w-6", game.color)} />
              </div>
              <h3 className="font-semibold text-slate-900">{game.label}</h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">{game.description}</p>
              {best && (
                <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                  <Trophy className="h-3 w-3 text-amber-500" />
                  Best: {Math.round((best.score / best.total) * 100)}%
                </div>
              )}
              <div className="absolute right-3 top-3 opacity-0 transition-opacity group-hover:opacity-100">
                <ArrowRight className="h-4 w-4 text-violet-500" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent scores */}
      {recentScores.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-500" />
            Recent Scores
          </h3>
          <div className="space-y-2">
            {recentScores.map((score) => {
              const game = GAMES.find((g) => g.id === score.game);
              const pct = score.total > 0 ? Math.round((score.score / score.total) * 100) : 0;
              return (
                <div key={score.id} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2">
                  <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", game?.bgColor || "bg-slate-100")}>
                    {game ? <game.icon className={cn("h-4 w-4", game.color)} /> : <Gamepad2 className="h-4 w-4 text-slate-400" />}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-900">{game?.label || "Game"}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(score.playedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-slate-700">
                      {score.score}/{score.total}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
