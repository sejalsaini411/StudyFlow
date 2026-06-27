# StudyFlow - Design System

## Product Concept
StudyFlow is a modern, full-stack study management application designed to help students and self-learners organize their academic life. It provides a dashboard overview, subject management, Pomodoro-style study sessions, task tracking, note-taking, calendar views, and progress analytics — all in a clean, responsive interface.

**Target user:** Students, lifelong learners, and professionals studying for certifications.

## Template Choice
No bundled template. Custom-built greenfield Vite + React + TypeScript app with Tailwind CSS and shadcn/ui-inspired components for maximum flexibility and modern aesthetic.

## Page / Route Map

| Route | Page | Purpose | Worker |
|-------|------|---------|--------|
| `/` | Dashboard | Overview: stats, recent activity, upcoming tasks, quick actions | main |
| `/subjects` | Subjects | CRUD for subjects/courses with color coding | page-1 |
| `/sessions` | Study Sessions | Pomodoro timer, session history, active session | page-2 |
| `/tasks` | Tasks | Full task management with filters, priorities, deadlines | page-3 |
| `/notes` | Notes | Notes organized by subject with search | page-4 |
| `/calendar` | Calendar | Monthly view with tasks and sessions overlaid | page-5 |
| `/progress` | Progress | Charts: study hours, task completion, subject breakdown | page-6 |
| `/settings` | Settings | App preferences, data export/import, theme | page-7 |

## Color Palette

**Primary:**
- `primary-50`: `#eff6ff`
- `primary-100`: `#dbeafe`
- `primary-500`: `#3b82f6`
- `primary-600`: `#2563eb`
- `primary-700`: `#1d4ed8`
- `primary-900`: `#1e3a8a`

**Secondary / Accent:**
- `accent-purple`: `#8b5cf6`
- `accent-emerald`: `#10b981`
- `accent-amber`: `#f59e0b`
- `accent-rose`: `#f43f5e`
- `accent-cyan`: `#06b6d4`

**Neutrals:**
- `bg-main`: `#f8fafc` (slate-50)
- `bg-card`: `#ffffff`
- `bg-sidebar`: `#0f172a` (slate-900)
- `text-primary`: `#0f172a` (slate-900)
- `text-secondary`: `#64748b` (slate-500)
- `text-muted`: `#94a3b8` (slate-400)
- `border`: `#e2e8f0` (slate-200)

**Subject Colors (preset swatches):**
- `#ef4444`, `#f97316`, `#f59e0b`, `#84cc16`, `#10b981`, `#06b6d4`, `#3b82f6`, `#8b5cf6`, `#ec4899`, `#64748b`

## Typography
- **Font:** Inter (system fallback: -apple-system, BlinkMacSystemFont, "Segoe UI")
- **Headings:** 700 weight, tracking tight (-0.025em)
- **H1:** 1.875rem (30px), H2: 1.5rem (24px), H3: 1.25rem (20px)
- **Body:** 0.875rem (14px), line-height 1.5
- **Small/Labels:** 0.75rem (12px), weight 500, uppercase with tracking wide

## Layout Rules
- **Sidebar:** 240px fixed on desktop (`lg:` breakpoint), collapsible to 64px icon-only on smaller screens, hidden on mobile with hamburger menu
- **Main content:** `ml-0 lg:ml-60` when sidebar expanded, fluid padding `p-6`
- **Max content width:** 1440px, centered
- **Card grid:** 1 col mobile, 2 col tablet, 3 col desktop, 4 col large desktop
- **Breakpoints:** sm:640px, md:768px, lg:1024px, xl:1280px, 2xl:1536px

## Shared Components

### SidebarNavigation
- Dark background (`bg-sidebar`), white text
- App logo + "StudyFlow" at top
- Nav links with icon + label, active state has left border indicator (`border-l-4 border-primary-500`) and lighter bg
- Bottom section: Settings link, compact user profile area
- Collapsible on mobile via overlay drawer

### TopBar
- Page title + breadcrumb
- Search input (global)
- Notification bell icon
- Current date display

### StatCard
- White card with subtle shadow
- Icon in colored circle top-left
- Large number stat
- Small trend indicator (+/- with percentage)
- Label below

### SubjectBadge
- Small rounded pill with subject color dot + name
- Used in tasks, notes, calendar events

### TaskItem
- Checkbox on left
- Title (strikethrough when completed)
- Subject badge
- Priority indicator (dot color: high=red, medium=amber, low=slate)
- Due date
- Hover: reveal edit/delete actions

### Modal
- Centered overlay, backdrop blur
- White rounded card, max-width by content type
- Close X top-right
- Footer: cancel + primary action buttons

### EmptyState
- Centered illustration (using lucide icon in large size + color)
- Title + description
- CTA button

### ConfirmDialog
- Danger variant for destructive actions
- Red action button

## Interaction Language
- **Hover:** Cards lift with shadow increase (`shadow-sm` → `shadow-md`), buttons darken slightly
- **Active/Focus:** Ring outline `ring-2 ring-primary-500 ring-offset-2`
- **Transitions:** All interactive elements `transition-all duration-200 ease-in-out`
- **Page entrance:** Fade + slight translateY (`opacity-0 translate-y-2` → `opacity-100 translate-y-0`, 200ms)
- **Loading:** Skeleton screens using animated pulse on gray backgrounds
- **Success:** Brief green toast/notification
- **Reduced motion:** Respect `prefers-reduced-motion`

## Dependencies
- `react` + `react-dom`
- `react-router-dom` (HashRouter)
- `lucide-react` (icons)
- `recharts` (charts for progress page)
- `date-fns` (date formatting, calendar)
- `framer-motion` (page transitions, animations)
- `tailwindcss` + `@tailwindcss/vite` or `tailwindcss` v3 + PostCSS
- `clsx` + `tailwind-merge` (class utilities)
- `uuid` (for generating IDs in localStorage)

## Data Persistence
- All data stored in `localStorage` with key `studyflow-data`
- JSON structure: `{ subjects: [], tasks: [], notes: [], sessions: [], settings: {} }`
- Seed with demo data on first load if empty
- Export/import JSON functionality in settings

## Asset Manifest
No custom images needed. Use lucide-react icons throughout. Any decorative elements use CSS gradients or SVG patterns.

## Demo Data
Seed realistic demo data: 4-5 subjects, 8-10 tasks with varied priorities, 5-10 past study sessions, 3-4 notes, goals for current week.
