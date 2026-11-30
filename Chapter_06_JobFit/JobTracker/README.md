# Job Tracker

Local-first Kanban job tracker built with Vite + React, Tailwind CSS, `@dnd-kit`, and IndexedDB (`idb`).

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173.

All data lives in the browser (IndexedDB) — no backend, no accounts. Use **Export** / **Import** in the header for JSON backups.

## Features

- Six drag-and-drop columns: Wishlist, Applied, Follow-up, Interview, Offer, Rejected
- Add/edit job slide-over with required-field validation
- Delete with confirmation
- Inline resume tags, salary, days-since-applied, LinkedIn link
- Search by company or role, column counts, date sort
- Light/dark mode, JSON export/import
