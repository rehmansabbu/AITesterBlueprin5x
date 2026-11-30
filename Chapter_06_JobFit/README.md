# Chapter 06 — Job Fit

Build a premium, local-first job search command center from a single detailed prompt.

## Folder contents

| Path | Description |
|---|---|
| `Prompt_JobTracker.md` | The prompt that specifies the full CareerFlow application. |
| `JobTracker/` | The implementation — Vite + React + TypeScript, built from the prompt. See [JobTracker/README.md](./JobTracker/README.md) for details. |

Live demo: <https://ai5x-jobtrackeraiagent.vercel.app>

## CareerFlow — Job Search Command Center

A working local-first job tracker with no backend, no accounts, and no external API calls:

- Dashboard with metrics, activity chart, funnel, upcoming actions, recent activity, and priority applications
- Applications Kanban with drag-and-drop and a sortable table view
- Job detail workspace with notes, follow-ups, interview rounds, and an activity timeline
- Follow-ups and interviews pages, including a calendar view
- Company CRM and resume library
- Analytics calculated from real user data
- Global search, combined filters, notifications, light/dark/system themes
- JSON/CSV export, JSON import with preview, and merge/replace confirmation
- Optional demo data that can be removed without affecting real records

## Run

```bash
cd JobTracker
npm install
npm run dev
```

Open <http://localhost:5173>.
