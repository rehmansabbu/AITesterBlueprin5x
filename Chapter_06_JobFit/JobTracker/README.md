# CareerFlow — Job Search Command Center

A local-first job search management app built from the Chapter 6 prompt. All data stays in the browser (IndexedDB) — no backend, no accounts, no external API calls.

Live demo: <https://ai5x-jobtrackeraiagent.vercel.app>

## Run

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

```bash
npm run build   # TypeScript check + production build
npm run lint    # oxlint
npm run preview # preview the production build
```

## Features

- **Dashboard** — summary metrics, activity chart (weekly/monthly), application funnel, upcoming actions, recent activity, priority applications, and a zero-data onboarding guide.
- **Applications** — Kanban board with drag-and-drop across six stages and within columns, plus a sortable table view. Add/edit slide-over with expandable sections, full job detail panel with notes, follow-ups, interviews, and an activity timeline.
- **Follow-ups** — overdue / due today / upcoming / completed groups with complete, reschedule, edit, open job, and delete actions.
- **Interviews** — upcoming and history lists plus a calendar view; rounds, types, interviewers, meeting links, preparation notes, feedback, results, and next-round tracking.
- **Companies** — lightweight CRM with industry, location, research notes, links, and application counts.
- **Resume Library** — resume versions, target roles, skills focus, preferred marker, and usage counts.
- **Analytics** — KPIs, applications over time, status funnel, source/role breakdowns, outcome distribution, and interview/offer conversion calculated from real data.
- **Search & filters** — global search in the header plus combined filters for status, priority, work mode, employment type, source, resume, follow-up, and applied date.
- **Notifications** — in-app reminders derived from follow-ups and interviews, with read/dismiss state.
- **Backup** — JSON export/import with schema version, preview, merge or replace (confirmed), plus CSV export.
- **Themes** — light, dark, and system preference, persisted.
- **Demo data** — optional sample workspace that can be removed without touching your own records.

## Tech stack

| Layer | Choice |
|---|---|
| Build | Vite |
| UI | React 19 + TypeScript |
| Routing | React Router |
| Styling | Tailwind CSS v4 |
| Icons | Lucide |
| Drag and drop | `@dnd-kit/core` + `@dnd-kit/sortable` |
| Charts | Recharts |
| Persistence | IndexedDB via `idb` |

## Project structure

```
src/
  components/
    layout/       Sidebar, Topbar, notifications
    jobs/         Kanban, cards, list, form, detail panel, filters
    interviews/   Interview form
    followups/    Follow-up form
    ui/           Modal, fields, badges, empty state, confirm dialog
  context/        DataProvider (all CRUD, activity log, theme) and toasts
  pages/          Dashboard, Applications, Interviews, FollowUps, Companies, Analytics, Resumes, Settings
  services/       IndexedDB access, import/export, demo data
  types/          Shared TypeScript models
  utils/          Constants, dates, formatting, analytics, job queries
```

## Data & storage

IndexedDB database `careerflow` (version 1) with object stores for jobs, follow-ups, interviews, companies, resumes, activity logs, notifications, and preferences. Mutations are written immediately. Jobs link to resumes and companies by id, and interviews/follow-ups link to jobs by `jobId`.

Import validates the JSON structure, required fields, schema version, and duplicate ids; replacing data always requires explicit confirmation. To reset, use **Settings → Danger zone**. Clearing browser storage also removes data, so keep periodic JSON backups.
