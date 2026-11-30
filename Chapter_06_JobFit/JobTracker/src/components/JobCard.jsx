import { useDraggable } from '@dnd-kit/core'
import { daysSince } from '../statuses'

export default function JobCard({ job, color, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: job.id,
  })
  const days = daysSince(job.dateApplied)
  const since = days === null ? 'No date' : days === 0 ? 'Applied today' : `${days}d since applied`

  return (
    <article
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        borderLeftColor: color,
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
      }}
      className={`group cursor-grab touch-none rounded-lg border border-l-4 border-slate-200 bg-white p-3 shadow-sm transition hover:shadow-md active:cursor-grabbing dark:border-slate-700 dark:bg-slate-900 ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
            {job.company}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{job.role}</p>
        </div>
        <button
          type="button"
          aria-label={`Edit ${job.company}`}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onEdit(job)
          }}
          className="rounded p-1 text-slate-400 opacity-0 transition hover:bg-slate-100 hover:text-slate-700 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
      </div>

      {job.resume && (
        <span className="mt-2 inline-block max-w-full truncate rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {job.resume}
        </span>
      )}

      {job.salary && (
        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{job.salary}</p>
      )}

      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>{since}</span>
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer"
            aria-label="Open LinkedIn job post"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            className="rounded p-1 text-blue-500 transition hover:bg-blue-50 dark:hover:bg-blue-500/10"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
            </svg>
          </a>
        )}
      </div>
    </article>
  )
}
