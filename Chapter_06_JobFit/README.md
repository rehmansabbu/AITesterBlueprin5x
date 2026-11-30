# Chapter 06 — Job Fit

A local-first **Job Tracker** built from a single prompt. The chapter shows how a detailed prompt can produce a complete, working web app with no backend.

## Folder contents

| Path | Description |
|---|---|
| `Prompt_JobTracker.md` | The prompt used to build the app. |
| `JobTracker/` | The Vite + React implementation. See its [README](./JobTracker/README.md) for project-level details. |

## What it does

Track job applications on a six-column Kanban board. Everything is stored in the browser with IndexedDB — no server, no accounts, no API calls.

**Columns:** Wishlist → Applied → Follow-up → Interview → Offer → Rejected

**Each job card stores:** company, role, LinkedIn URL, resume used, date applied, salary range, notes, and status. Cards show a resume tag, days since applied, and a clickable LinkedIn link.

## Features

- Drag-and-drop between columns (with column counts updating live)
- Add/edit via a slide-over form with required-field validation
- Delete with confirmation
- Search by company or role
- Sort by date applied (newest/oldest)
- Light/dark mode
- JSON export/import for backup and restore
- Responsive layout with independently scrollable columns

## Tech stack

| Layer | Choice |
|---|---|
| Build tool | Vite |
| UI | React (functional components + hooks) |
| Styling | Tailwind CSS |
| Drag and drop | `@dnd-kit/core` |
| Persistence | IndexedDB via `idb` |

## Run it

```bash
cd JobTracker
npm install
npm run dev
```

Open <http://localhost:5173>.

Other scripts:

```bash
npm run build   # production build into dist/
npm run lint    # oxlint
```

## How data is stored

The app opens an IndexedDB database named `job-tracker` with a single `jobs` object store keyed by `id` (with `status` and `dateApplied` indexes). Every create, update, drag, and delete is written immediately, so a page reload restores the board exactly as you left it. Use **Export** in the header to download a JSON snapshot, and **Import** to merge one back in.
