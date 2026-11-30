import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Columns3, List, Plus } from 'lucide-react'
import type { Job, Status } from '../types'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import {
  EMPTY_FILTERS,
  filterJobs,
  sortJobs,
  type JobFilters,
  type JobSort,
} from '../utils/jobQuery'
import { cn } from '../utils/format'
import FilterBar from '../components/jobs/FilterBar'
import JobList from '../components/jobs/JobList'
import KanbanBoard from '../components/jobs/KanbanBoard'
import JobForm from '../components/jobs/JobForm'
import JobDetailPanel from '../components/jobs/JobDetailPanel'
import ConfirmDialog from '../components/ui/ConfirmDialog'

const FILTER_KEYS: (keyof JobFilters)[] = [
  'q',
  'status',
  'priority',
  'workMode',
  'employmentType',
  'source',
  'resume',
  'followUp',
  'applied',
]

export default function Applications() {
  const { jobs, resumes, deleteJob } = useData()
  const { showToast } = useToast()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<'kanban' | 'list'>('kanban')
  const [form, setForm] = useState<{ job?: Job; status?: Status } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Job | null>(null)

  const filters = useMemo<JobFilters>(
    () => ({
      ...EMPTY_FILTERS,
      q: params.get('q') ?? '',
      status: params.get('status') ?? '',
      priority: params.get('priority') ?? '',
      workMode: params.get('workMode') ?? '',
      employmentType: params.get('employmentType') ?? '',
      source: params.get('source') ?? '',
      resume: params.get('resume') ?? '',
      followUp: params.get('followUp') ?? '',
      applied: params.get('applied') ?? '',
    }),
    [params],
  )

  const sort = (params.get('sort') as JobSort | null) ?? 'newest'
  const selectedJobId = params.get('job')

  const filtered = useMemo(
    () => sortJobs(filterJobs(jobs, filters), sort),
    [jobs, filters, sort],
  )

  const sources = useMemo(
    () =>
      [
        ...new Set(jobs.map((job) => job.jobSource).filter((source): source is string => Boolean(source))),
      ].sort(),
    [jobs],
  )

  function updateFilter(key: keyof JobFilters, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  function changeSort(value: JobSort) {
    const next = new URLSearchParams(params)
    if (value === 'newest') next.delete('sort')
    else next.set('sort', value)
    setParams(next, { replace: true })
  }

  function clearFilters() {
    const next = new URLSearchParams(params)
    for (const key of FILTER_KEYS) next.delete(key)
    setParams(next, { replace: true })
  }

  function openJob(job: Job) {
    const next = new URLSearchParams(params)
    next.set('job', job.id)
    setParams(next, { replace: true })
  }

  function closeJob() {
    const next = new URLSearchParams(params)
    next.delete('job')
    setParams(next, { replace: true })
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    await deleteJob(pendingDelete)
    showToast('Job deleted.')
    if (pendingDelete.id === selectedJobId) closeJob()
    setPendingDelete(null)
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight">Applications</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {jobs.length} tracked · {filtered.length} shown
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700" role="group" aria-label="View mode">
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition',
                view === 'kanban'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
              )}
              aria-pressed={view === 'kanban'}
            >
              <Columns3 size={14} />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition',
                view === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
              )}
              aria-pressed={view === 'list'}
            >
              <List size={14} />
              List
            </button>
          </div>
          <button type="button" className="btn-primary" onClick={() => setForm({ status: 'wishlist' })}>
            <Plus size={15} />
            Add job
          </button>
        </div>
      </div>

      <FilterBar
        filters={filters}
        onChange={updateFilter}
        onClear={clearFilters}
        sort={sort}
        onSortChange={changeSort}
        resumes={resumes}
        sources={sources}
      />

      {view === 'kanban' ? (
        <div className="min-h-0 flex-1">
          <KanbanBoard
            jobs={filtered}
            onOpen={openJob}
            onEdit={(job) => setForm({ job })}
            onAdd={(status) => setForm({ status })}
          />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <JobList
            jobs={filtered}
            sort={sort}
            onSort={changeSort}
            onOpen={openJob}
            onEdit={(job) => setForm({ job })}
            onDelete={setPendingDelete}
          />
        </div>
      )}

      {form && (
        <JobForm
          job={form.job}
          defaultStatus={form.status ?? 'wishlist'}
          onClose={() => setForm(null)}
        />
      )}

      {selectedJobId && (
        <JobDetailPanel
          jobId={selectedJobId}
          onClose={closeJob}
          onEdit={(job) => setForm({ job })}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this job?"
        message={
          pendingDelete
            ? `This will permanently remove ${pendingDelete.companyName} — ${pendingDelete.jobTitle} along with its follow-ups and interviews.`
            : ''
        }
        onConfirm={() => void confirmDelete()}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
