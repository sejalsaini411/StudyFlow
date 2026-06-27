import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Timer,
  CheckSquare,
  FileText,
  CalendarDays,
  BarChart3,
  Settings,
  Menu,
  X,
  Search,
  Sparkles,
  BookMarked,
  MessageCircle,
  Gamepad2,
} from "lucide-react";
import { cn } from "../lib/utils";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard, color: "bg-lavender-300/30 text-lavender-600" },
  { path: "/subjects", label: "Subjects", icon: BookOpen, color: "bg-sky-300/30 text-sky-600" },
  { path: "/sessions", label: "Focus", icon: Timer, color: "bg-sage-300/30 text-sage-600" },
  { path: "/tasks", label: "Tasks", icon: CheckSquare, color: "bg-blush-300/30 text-blush-600" },
  { path: "/notes", label: "Notes", icon: FileText, color: "bg-warm-300/30 text-warm-600" },
  { path: "/ai-buddy", label: "AI Buddy", icon: MessageCircle, color: "bg-lavender-300/30 text-lavender-600" },
  { path: "/games", label: "Games", icon: Gamepad2, color: "bg-sky-300/30 text-sky-600" },
  { path: "/calendar", label: "Calendar", icon: CalendarDays, color: "bg-sage-300/30 text-sage-600" },
  { path: "/progress", label: "Progress", icon: BarChart3, color: "bg-blush-300/30 text-blush-600" },
  { path: "/settings", label: "Settings", icon: Settings, color: "bg-warm-300/30 text-warm-600" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="relative flex min-h-[100dvh] overflow-hidden font-sans">
      {/* Decorative floating elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-12 left-[8%] text-2xl opacity-[0.07] animate-float-slow">✨</div>
        <div className="absolute top-32 right-[12%] text-xl opacity-[0.06] animate-float">🌸</div>
        <div className="absolute bottom-24 left-[15%] text-lg opacity-[0.05] animate-float-fast">☁️</div>
        <div className="absolute top-1/2 right-[6%] text-2xl opacity-[0.06] animate-float-slow">💫</div>
        <div className="absolute bottom-16 right-[20%] text-xl opacity-[0.05] animate-float">🌿</div>
        <div className="absolute top-20 left-[25%] text-lg opacity-[0.04] animate-float-fast">⭐</div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 sidebar-aesthetic transition-transform duration-500 ease-out lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-20 items-center gap-3 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-300 via-violet-300 to-blush-300 shadow-[0_10px_30px_rgba(200,182,255,0.34)]">
            <BookMarked className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-text-primary">StudyFlow</span>
            <p className="-mt-0.5 text-[10px] font-semibold text-text-muted">Your calm study studio ✨</p>
          </div>
          <button
            className="ml-auto lg:hidden text-text-muted hover:text-text-primary transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1.5 px-4 py-2">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "nav-item-aesthetic group",
                  active && "active"
                )}
              >
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-300",
                  active ? "bg-white/30" : item.color
                )}>
                  <item.icon className="h-4 w-4" />
                </div>
                <span className="font-semibold">{item.label}</span>
                {active && (
                  <Sparkles className="ml-auto h-3.5 w-3.5 text-white/80 animate-pulse-soft" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto px-6 pb-6">
          <div className="rounded-[22px] border border-white/70 bg-gradient-to-br from-lavender-100/80 via-white/80 to-blush-100/70 p-4 shadow-[0_10px_30px_rgba(200,182,255,0.16)] backdrop-blur-sm">
            <p className="text-xs font-semibold leading-relaxed text-text-secondary">
              "Every small step is progress. You're doing amazing! 🌟"
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col lg:ml-64 relative z-10">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-20 items-center gap-4 px-4 lg:px-8">
          <button
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 backdrop-blur-sm border border-lavender-100/50 shadow-soft text-text-secondary hover:text-text-primary transition-all"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="relative hidden md:block flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lavender-400" />
            <input
              type="text"
              placeholder="Search anything... 🔍"
              className="input-pastel pl-10 shadow-[0_10px_30px_rgba(200,182,255,0.12)]"
            />
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-[20px] border border-lavender-100/60 bg-white/80 px-4 py-2 shadow-[0_10px_30px_rgba(200,182,255,0.12)] backdrop-blur-sm">
              <span className="text-lg">📅</span>
              <span className="text-sm font-semibold text-text-secondary">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-300 to-blush-300 text-sm font-extrabold text-white shadow-[0_10px_30px_rgba(200,182,255,0.25)]">
              ✨
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 pb-6 lg:px-8">
          <div className="mx-auto max-w-7xl page-transition">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
