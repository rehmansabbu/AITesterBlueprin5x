import { ArrowUpDown, Eye, Pencil, Trash2, ExternalLink } from 'lucide-react'
import type { Job, Status } from '../../types'
import { STATUSES } from '../../utils/constants'
import { formatDate, formatShortDate } from '../../utils/date'
import { formatSalary, cn } from '../../utils/format'
import type { JobSort } from '../../utils/jobQuery'
import { useData } from '../../context/DataContext'
import { PriorityBadge } from '../ui/Badges'
import { CompanyAvatar } from './JobCard'

interface JobListProps {
  jobs: Job[]
  sort: JobSort
  onSort: (sort: JobSort) => void
  onOpen: (job: Job) => void
  onEdit: (job: Job) => void
  onDelete: (job: Job) => void
}

function SortButton({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap text-left font-semibold uppercase tracking-wide transition hover:text-slate-700 dark:hover:text-slate-200',
        active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500',
      )}
    >
      {label}
      <ArrowUpDown size={10} />
    </button>
  )
}

export default function JobList({ jobs, sort, onSort, onOpen, onEdit, onDelete }: JobListProps) {
  const { setJobStatus } = useData()

  if (jobs.length === 0) {
    return (
      <div className="card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
        No applications match the current filters.
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
          <colgroup>
            <col className="w-[14%]" />
            <col className="w-[15%]" />
            <col className="w-[9%]" />
            <col className="w-[10%]" />
            <col className="w-[11%]" />
            <col className="w-[9%]" />
            <col className="w-[7%]" />
            <col className="w-[8%]" />
            <col className="w-[7%]" />
            <col className="w-[10%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-slate-200 text-[11px] dark:border-slate-800">
              <th className="px-2 py-2.5">
                <SortButton
                  label="Company"
                  active={sort === 'company_asc' || sort === 'company_desc'}
                  onClick={() => onSort(sort === 'company_asc' ? 'company_desc' : 'company_asc')}
                />
              </th>
              <th className="px-2 py-2.5">
                <SortButton
                  label="Role"
                  active={sort === 'role_asc' || sort === 'role_desc'}
                  onClick={() => onSort(sort === 'role_asc' ? 'role_desc' : 'role_asc')}
                />
              </th>
              <th className="px-2 py-2.5">
                <SortButton label="Status" active={sort === 'status'} onClick={() => onSort('status')} />
              </th>
              <th className="px-2 py-2.5 font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Location
              </th>
              <th className="px-2 py-2.5 font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Salary
              </th>
              <th className="px-2 py-2.5">
                <SortButton
                  label="Applied"
                  active={sort === 'applied_desc' || sort === 'applied_asc'}
                  onClick={() => onSort(sort === 'applied_desc' ? 'applied_asc' : 'applied_desc')}
                />
              </th>
              <th className="px-2 py-2.5">
                <SortButton
                  label="Priority"
                  active={sort === 'priority'}
                  onClick={() => onSort('priority')}
                />
              </th>
              <th className="px-2 py-2.5 font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Resume
              </th>
              <th className="px-2 py-2.5 font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Follow-up
              </th>
              <th className="px-2 py-2.5 text-right font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr
                key={job.id}
                className="border-b border-slate-100 transition last:border-0 hover:bg-slate-50/80 dark:border-slate-800/70 dark:hover:bg-slate-800/40"
              >
                <td className="px-2 py-2.5">
                  <button
                    type="button"
                    onClick={() => onOpen(job)}
                    className="flex min-w-0 items-center gap-2 text-left"
                  >
                    <CompanyAvatar name={job.companyName} className="h-7 w-7" />
                    <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                      {job.companyName}
                    </span>
                  </button>
                </td>
                <td className="truncate px-2 py-2.5 text-slate-600 dark:text-slate-300">
                  <span className="flex min-w-0 items-center gap-1">
                    <span className="truncate">{job.jobTitle}</span>
                    {job.jobUrl && (
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-500"
                        aria-label="Open job posting"
                      >
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </span>
                </td>
                <td className="px-2 py-2.5">
                  <label className="sr-only" htmlFor={`status-${job.id}`}>
                    Status for {job.companyName}
                  </label>
                  <select
                    id={`status-${job.id}`}
                    value={job.status}
                    onChange={(event) => void setJobStatus(job, event.target.value as Status)}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="truncate px-2 py-2.5 text-slate-500 dark:text-slate-400">
                  {job.location || '—'}
                </td>
                <td className="truncate px-2 py-2.5 text-slate-500 dark:text-slate-400">
                  {formatSalary(job) || '—'}
                </td>
                <td className="truncate px-2 py-2.5 text-slate-500 dark:text-slate-400">
                  <span title={formatDate(job.dateApplied)}>{formatShortDate(job.dateApplied)}</span>
                </td>
                <td className="px-2 py-2.5">
                  <PriorityBadge priority={job.priority} />
                </td>
                <td className="truncate px-2 py-2.5 text-slate-500 dark:text-slate-400">
                  {job.resumeName || '—'}
                </td>
                <td className="truncate px-2 py-2.5 text-slate-500 dark:text-slate-400">
                  {job.followUpDate ? (
                    <span title={formatDate(job.followUpDate)}>
                      {formatShortDate(job.followUpDate)}
                      {job.followUpStatus === 'completed' ? ' · done' : ''}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="px-2 py-2.5">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      className="icon-btn h-6 w-6"
                      onClick={() => onOpen(job)}
                      aria-label={`View ${job.companyName}`}
                    >
                      <Eye size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn h-6 w-6"
                      onClick={() => onEdit(job)}
                      aria-label={`Edit ${job.companyName}`}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn h-6 w-6 hover:text-rose-600 dark:hover:text-rose-400"
                      onClick={() => onDelete(job)}
                      aria-label={`Delete ${job.companyName}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
