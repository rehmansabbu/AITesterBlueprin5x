import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CalendarClock, ExternalLink, MapPin, Pencil } from 'lucide-react'
import type { Job } from '../../types'
import { STATUS_MAP } from '../../utils/constants'
import { daysSince, formatShortDate, relativeDueDate } from '../../utils/date'
import { cn, companyColor, formatSalary, initials } from '../../utils/format'
import { PriorityBadge } from '../ui/Badges'

interface JobCardProps {
  job: Job
  onOpen: (job: Job) => void
  onEdit: (job: Job) => void
}

export function CompanyAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold',
        companyColor(name),
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

export default function JobCard({ job, onOpen, onEdit }: JobCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: job.id,
  })
  const status = STATUS_MAP[job.status]
  const applied = daysSince(job.dateApplied)
  const salary = formatSalary(job)
  const workModeLabel = job.workMode
    ? job.workMode[0].toUpperCase() + job.workMode.slice(1)
    : ''
  const locationLabel =
    job.location && job.location.toLowerCase() !== workModeLabel.toLowerCase()
      ? job.location
      : ''

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        borderLeftColor: status.hex,
      }}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(job)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen(job)
        }
      }}
      tabIndex={0}
      aria-label={`${job.companyName} — ${job.jobTitle}`}
      className={cn(
        'group cursor-grab touch-none rounded-lg border border-l-4 border-slate-200 bg-white p-3 text-left shadow-sm outline-none transition hover:shadow-md focus-visible:ring-2 focus-visible:ring-indigo-500/40 active:cursor-grabbing dark:border-slate-700 dark:bg-slate-900',
        isDragging && 'opacity-40',
      )}
    >
      <div className="flex items-start gap-2">
        <CompanyAvatar name={job.companyName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight text-slate-800 dark:text-slate-100">
            {job.jobTitle}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{job.companyName}</p>
        </div>
        <button
          type="button"
          aria-label={`Edit ${job.companyName} — ${job.jobTitle}`}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onEdit(job)
          }}
          className="rounded p-1 text-slate-400 opacity-0 transition hover:bg-slate-100 hover:text-slate-700 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <Pencil size={13} />
        </button>
      </div>

      <div className="mt-2 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
        {(locationLabel || workModeLabel) && (
          <p className="flex items-center gap-1 truncate">
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">
              {[locationLabel, workModeLabel].filter(Boolean).join(' · ')}
            </span>
          </p>
        )}
        {salary && <p className="font-medium text-slate-600 dark:text-slate-300">{salary}</p>}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={job.priority} />
        {job.resumeName && (
          <span className="max-w-[130px] truncate rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {job.resumeName}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] text-slate-400 dark:border-slate-800">
        <span>
          {job.dateApplied
            ? applied === 0
              ? 'Applied today'
              : `${applied}d since applied`
            : `Added ${formatShortDate(job.createdAt)}`}
        </span>
        <span className="flex items-center gap-2">
          {job.followUpDate && job.followUpStatus === 'pending' && (
            <span
              className={cn(
                'flex items-center gap-0.5',
                job.followUpDate < new Date().toISOString().slice(0, 10)
                  ? 'text-rose-500'
                  : 'text-amber-600 dark:text-amber-400',
              )}
              title={`Follow-up ${relativeDueDate(job.followUpDate)}`}
            >
              <CalendarClock size={11} />
              {relativeDueDate(job.followUpDate)}
            </span>
          )}
          {job.jobUrl && (
            <a
              href={job.jobUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open job posting"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => event.stopPropagation()}
              className="rounded p-0.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10"
            >
              <ExternalLink size={12} />
            </a>
          )}
        </span>
      </div>
    </article>
  )
}

export function JobCardPreview({ job }: { job: Job }) {
  return (
    <div
      className="w-64 rotate-2 rounded-lg border border-l-4 border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900"
      style={{ borderLeftColor: STATUS_MAP[job.status].hex }}
    >
      <p className="truncate text-sm font-semibold">{job.jobTitle}</p>
      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{job.companyName}</p>
    </div>
  )
}
