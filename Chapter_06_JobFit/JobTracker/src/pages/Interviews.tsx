import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  User,
} from 'lucide-react'
import type { Interview } from '../types'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { INTERVIEW_STATUSES, INTERVIEW_TYPES, labelFor } from '../utils/constants'
import {
  formatDate,
  formatDateTime,
  formatTime,
  monthMatrix,
  toISODate,
  todayISO,
} from '../utils/date'
import { cn } from '../utils/format'
import InterviewForm from '../components/interviews/InterviewForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const STATUS_STYLES: Record<string, string> = {
  scheduled: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  rescheduled: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  cancelled: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
}

export default function Interviews() {
  const { interviews, jobs, deleteInterview } = useData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState<{ interview?: Interview; initialJobId?: string } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Interview | null>(null)
  const [view, setView] = useState<'upcoming' | 'calendar'>('upcoming')
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selectedDate, setSelectedDate] = useState(todayISO())

  useEffect(() => {
    if (params.get('new') !== '1') return
    setForm({ initialJobId: params.get('job') ?? undefined })
    const next = new URLSearchParams(params)
    next.delete('new')
    setParams(next, { replace: true })
  }, [params, setParams])

  const sorted = useMemo(
    () => [...interviews].sort((a, b) => a.dateTime.localeCompare(b.dateTime)),
    [interviews],
  )
  const now = new Date()
  const upcoming = sorted.filter(
    (interview) => interview.status === 'scheduled' && new Date(interview.dateTime) >= now,
  )
  const history = [...sorted]
    .filter((interview) => !upcoming.some((item) => item.id === interview.id))
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime))

  const matrix = monthMatrix(cursor.year, cursor.month)
  const interviewsByDate = useMemo(() => {
    const map = new Map<string, Interview[]>()
    for (const interview of interviews) {
      const key = interview.dateTime.slice(0, 10)
      const list = map.get(key) ?? []
      list.push(interview)
      map.set(key, list)
    }
    return map
  }, [interviews])

  const selectedInterviews = (interviewsByDate.get(selectedDate) ?? []).sort((a, b) =>
    a.dateTime.localeCompare(b.dateTime),
  )

  const jobFor = (jobId: string) => jobs.find((job) => job.id === jobId)

  function shiftMonth(delta: number) {
    setCursor((prev) => {
      const date = new Date(prev.year, prev.month + delta, 1)
      return { year: date.getFullYear(), month: date.getMonth() }
    })
  }

  function renderCard(interview: Interview) {
    const job = jobFor(interview.jobId)
    return (
      <div key={interview.id} className="card p-3.5">
        <div className="flex flex-wrap items-start gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
            <CalendarDays size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="truncate text-sm font-semibold text-slate-800 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
                onClick={() => navigate(`/applications?job=${interview.jobId}`)}
              >
                {job?.companyName ?? 'Unknown company'}
              </button>
              <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {labelFor(INTERVIEW_TYPES, interview.type)}
              </span>
              <span className={cn('badge', STATUS_STYLES[interview.status])}>
                {labelFor(INTERVIEW_STATUSES, interview.status)}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {interview.round} · {job?.jobTitle ?? ''}
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Clock size={11} /> {formatDateTime(interview.dateTime)}
                {interview.timezone ? ` (${interview.timezone})` : ''}
              </span>
              {interview.duration && <span>{interview.duration} min</span>}
              {interview.interviewer && (
                <span className="inline-flex items-center gap-1">
                  <User size={11} /> {interview.interviewer}
                </span>
              )}
            </p>
            {(interview.prepNotes || interview.feedback) && (
              <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                {interview.prepNotes || interview.feedback}
              </p>
            )}
            {interview.nextRoundDate && (
              <p className="mt-1 text-[11px] text-indigo-500">
                Next round: {formatDate(interview.nextRoundDate)}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            {interview.meetingLink && (
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="icon-btn h-7 w-7"
                aria-label="Open meeting link"
              >
                <ExternalLink size={14} />
              </a>
            )}
            <button
              type="button"
              className="icon-btn h-7 w-7"
              onClick={() => setForm({ interview })}
              aria-label="Edit interview"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              className="icon-btn h-7 w-7 hover:text-rose-600 dark:hover:text-rose-400"
              onClick={() => setPendingDelete(interview)}
              aria-label="Delete interview"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-3 sm:p-4">
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Interviews</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {upcoming.length} upcoming · {history.length} in history
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700">
            {(['upcoming', 'calendar'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={cn(
                  'rounded-md px-2.5 py-1.5 text-xs font-medium capitalize transition',
                  view === mode
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
                )}
                aria-pressed={view === mode}
              >
                {mode}
              </button>
            ))}
          </div>
          <button type="button" className="btn-primary" onClick={() => setForm({})}>
            <Plus size={15} /> Add interview
          </button>
        </div>
      </div>

      {view === 'calendar' && (
        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              {new Date(cursor.year, cursor.month, 1).toLocaleDateString(undefined, {
                month: 'long',
                year: 'numeric',
              })}
            </h2>
            <div className="flex items-center gap-1">
              <button type="button" className="icon-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="btn-ghost px-2 py-1 text-xs"
                onClick={() => {
                  const today = new Date()
                  setCursor({ year: today.getFullYear(), month: today.getMonth() })
                  setSelectedDate(todayISO())
                }}
              >
                Today
              </button>
              <button type="button" className="icon-btn" onClick={() => shiftMonth(1)} aria-label="Next month">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {WEEKDAYS.map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {matrix.map((date) => {
              const iso = toISODate(date)
              const inMonth = date.getMonth() === cursor.month
              const dayInterviews = interviewsByDate.get(iso) ?? []
              const selected = iso === selectedDate
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={cn(
                    'min-h-[64px] rounded-lg border p-1.5 text-left transition',
                    inMonth
                      ? 'border-slate-200 hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-500/40'
                      : 'border-transparent opacity-40',
                    selected && 'border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400',
                    iso === todayISO() && 'bg-indigo-50/60 dark:bg-indigo-500/10',
                  )}
                >
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {date.getDate()}
                  </span>
                  <span className="mt-1 block space-y-0.5">
                    {dayInterviews.slice(0, 2).map((interview) => (
                      <span
                        key={interview.id}
                        className="block truncate rounded bg-violet-100 px-1 text-[9px] font-medium text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
                      >
                        {formatTime(interview.dateTime)} {interview.round}
                      </span>
                    ))}
                    {dayInterviews.length > 2 && (
                      <span className="block text-[9px] text-slate-400">
                        +{dayInterviews.length - 2} more
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {formatDate(selectedDate)} · {selectedInterviews.length} interview
              {selectedInterviews.length === 1 ? '' : 's'}
            </h3>
            <div className="mt-2 space-y-2">
              {selectedInterviews.length === 0 && (
                <p className="text-xs text-slate-400">No interviews on this day.</p>
              )}
              {selectedInterviews.map(renderCard)}
            </div>
          </div>
        </section>
      )}

      {view === 'upcoming' &&
        (interviews.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No interviews scheduled"
            description="Add an interview from a job to track rounds, preparation, and feedback."
            action={
              <button type="button" className="btn-primary" onClick={() => setForm({})}>
                <Plus size={15} /> Add your first interview
              </button>
            }
          />
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="text-sm font-semibold">Upcoming</h2>
              {upcoming.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-xs text-slate-400 dark:border-slate-800">
                  No scheduled interviews. Add one when a recruiter reaches out.
                </p>
              ) : (
                <div className="space-y-2">{upcoming.map(renderCard)}</div>
              )}
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-semibold">Interview history</h2>
              {history.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-xs text-slate-400 dark:border-slate-800">
                  Completed and cancelled interviews will appear here.
                </p>
              ) : (
                <div className="space-y-2">{history.map(renderCard)}</div>
              )}
            </section>
          </>
        ))}

      {form && (
        <InterviewForm
          existing={form.interview}
          initialJobId={form.initialJobId}
          onClose={() => setForm(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete interview?"
        message={
          pendingDelete
            ? `Remove "${pendingDelete.round}" from the interview timeline? This cannot be undone.`
            : ''
        }
        onConfirm={() => {
          if (!pendingDelete) return
          void deleteInterview(pendingDelete)
          showToast('Interview deleted.')
        }}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
