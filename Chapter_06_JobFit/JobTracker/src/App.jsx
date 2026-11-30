import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import Column from './components/Column'
import JobModal from './components/JobModal'
import { deleteJob, getJobs, putJob } from './db'
import { STATUSES } from './statuses'

const iconButton =
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'

export default function App() {
  const [jobs, setJobs] = useState([])
  const [ready, setReady] = useState(false)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [dark, setDark] = useState(
    () => localStorage.getItem('job-tracker-theme') === 'dark',
  )
  const [editor, setEditor] = useState(null)
  const [activeId, setActiveId] = useState(null)
  const fileRef = useRef(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  )

  useEffect(() => {
    getJobs()
      .then(setJobs)
      .catch(() => setJobs([]))
      .finally(() => setReady(true))
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('job-tracker-theme', dark ? 'dark' : 'light')
  }, [dark])

  const resumes = useMemo(
    () => [...new Set(jobs.map((job) => job.resume).filter(Boolean))],
    [jobs],
  )

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return jobs
    return jobs.filter(
      (job) =>
        job.company.toLowerCase().includes(term) ||
        job.role.toLowerCase().includes(term),
    )
  }, [jobs, query])

  const columns = useMemo(() => {
    const grouped = Object.fromEntries(STATUSES.map((status) => [status.id, []]))
    for (const job of visible) {
      const list = grouped[job.status] ?? grouped.wishlist
      list.push(job)
    }
    for (const list of Object.values(grouped)) {
      list.sort((a, b) => {
        const diff =
          new Date(a.dateApplied).getTime() - new Date(b.dateApplied).getTime()
        return sort === 'newest' ? -diff : diff
      })
    }
    return grouped
  }, [visible, sort])

  async function saveJob(data) {
    const job =
      editor.mode === 'edit'
        ? { ...editor.job, ...data }
        : {
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            ...data,
          }

    setJobs((prev) =>
      editor.mode === 'edit'
        ? prev.map((item) => (item.id === job.id ? job : item))
        : [job, ...prev],
    )
    setEditor(null)
    await putJob(job)
  }

  async function removeJob(job) {
    if (!window.confirm(`Delete ${job.company} — ${job.role}?`)) return
    setJobs((prev) => prev.filter((item) => item.id !== job.id))
    setEditor(null)
    await deleteJob(job.id)
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null)
    if (!over) return
    const status = String(over.id).replace('col-', '')
    if (!STATUSES.some((item) => item.id === status)) return
    const job = jobs.find((item) => item.id === active.id)
    if (!job || job.status === status) return

    const updated = { ...job, status }
    setJobs((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    putJob(updated)
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(jobs, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `job-tracker-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function importJson(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      const data = JSON.parse(await file.text())
      if (!Array.isArray(data)) throw new Error('Not an array')

      const imported = data
        .filter((job) => job && job.company && job.role)
        .map((job) => ({
          ...job,
          id: job.id || crypto.randomUUID(),
          status: STATUSES.some((status) => status.id === job.status)
            ? job.status
            : 'wishlist',
          dateApplied: job.dateApplied || new Date().toISOString().slice(0, 10),
        }))

      for (const job of imported) await putJob(job)
      setJobs((prev) => {
        const map = new Map(prev.map((job) => [job.id, job]))
        imported.forEach((job) => map.set(job.id, job))
        return [...map.values()]
      })
    } catch {
      window.alert('Could not import: invalid JSON backup file.')
    }
  }

  const activeJob = jobs.find((job) => job.id === activeId)
  const activeColor = STATUSES.find((status) => status.id === activeJob?.status)?.color

  return (
    <div className="flex h-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <h1 className="mr-1 text-lg font-bold tracking-tight">Job Tracker</h1>
        <span className="hidden text-xs text-slate-400 sm:inline">
          {jobs.length} saved
        </span>

        <div className="relative ml-auto w-full min-w-[180px] max-w-xs flex-1 sm:mb-0">
          <svg className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search company or role"
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Sort by date applied"
          className={iconButton}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>

        <button type="button" className={iconButton} onClick={exportJson}>
          Export
        </button>
        <button type="button" className={iconButton} onClick={() => fileRef.current?.click()}>
          Import
        </button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={importJson} />

        <button
          type="button"
          className={iconButton}
          onClick={() => setDark((value) => !value)}
          aria-label="Toggle dark mode"
        >
          {dark ? 'Light' : 'Dark'}
        </button>

        <button
          type="button"
          onClick={() => setEditor({ mode: 'new', status: 'wishlist' })}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Add job
        </button>
      </header>

      <main className="min-h-0 flex-1 overflow-x-auto p-3">
        {ready ? (
          <DndContext
            sensors={sensors}
            onDragStart={({ active }) => setActiveId(active.id)}
            onDragCancel={() => setActiveId(null)}
            onDragEnd={handleDragEnd}
          >
            <div className="flex h-full min-h-0 gap-3">
              {STATUSES.map((status) => (
                <Column
                  key={status.id}
                  status={status}
                  jobs={columns[status.id]}
                  onEdit={(job) => setEditor({ mode: 'edit', job })}
                  onAdd={(id) => setEditor({ mode: 'new', status: id })}
                />
              ))}
            </div>

            <DragOverlay dropAnimation={null}>
              {activeJob && (
                <div
                  className="w-64 rotate-2 rounded-lg border border-l-4 border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                  style={{ borderLeftColor: activeColor }}
                >
                  <p className="truncate text-sm font-semibold">{activeJob.company}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {activeJob.role}
                  </p>
                </div>
              )}
            </DragOverlay>
          </DndContext>
        ) : (
          <p className="p-6 text-sm text-slate-400">Loading saved jobs…</p>
        )}
      </main>

      {editor && (
        <JobModal
          initial={editor.mode === 'edit' ? editor.job : { status: editor.status }}
          resumes={resumes}
          onClose={() => setEditor(null)}
          onSave={saveJob}
          onDelete={editor.mode === 'edit' ? removeJob : undefined}
        />
      )}
    </div>
  )
}
