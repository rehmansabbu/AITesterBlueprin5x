import { useDroppable } from '@dnd-kit/core'
import JobCard from './JobCard'

export default function Column({ status, jobs, onEdit, onAdd }) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${status.id}` })

  return (
    <section className="flex min-w-[210px] flex-1 flex-col rounded-xl border border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-900/60">
      <header className="flex items-center gap-2 px-3 py-2.5">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: status.color }} />
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          {status.label}
        </h2>
        <span className="rounded-full bg-slate-200 px-1.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          {jobs.length}
        </span>
        <button
          type="button"
          aria-label={`Add job to ${status.label}`}
          onClick={() => onAdd(status.id)}
          className="ml-auto rounded p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </header>

      <div
        ref={setNodeRef}
        className={`min-h-0 flex-1 space-y-2 overflow-y-auto px-2 pb-2 transition-colors ${
          isOver ? 'bg-blue-50/70 dark:bg-blue-500/10' : ''
        }`}
      >
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} color={status.color} onEdit={onEdit} />
        ))}
        {jobs.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
            No jobs
          </p>
        )}
      </div>
    </section>
  )
}
