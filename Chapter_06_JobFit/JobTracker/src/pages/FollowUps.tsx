import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Mail,
  Pencil,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react'
import type { FollowUp } from '../types'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { FOLLOW_UP_TYPES, labelFor } from '../utils/constants'
import { formatDate, formatRelativeTime, relativeDueDate, todayISO } from '../utils/date'
import { cn } from '../utils/format'
import FollowUpForm from '../components/followups/FollowUpForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

const TYPE_ICONS = {
  email: Mail,
  call: Phone,
  linkedin: ExternalLink,
  other: BellRing,
} as const

function FollowUpCard({
  followUp,
  onComplete,
  onReschedule,
  onDelete,
  onOpenJob,
}: {
  followUp: FollowUp
  onComplete: () => void
  onReschedule: () => void
  onDelete: () => void
  onOpenJob: () => void
}) {
  const Icon = TYPE_ICONS[followUp.type]
  const overdue = followUp.status === 'pending' && followUp.date < todayISO()
  const dueToday = followUp.status === 'pending' && followUp.date === todayISO()

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 sm:flex-row sm:items-center">
      <span
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
          followUp.status === 'completed'
            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300'
            : overdue
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
              : dueToday
                ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
        )}
      >
        {followUp.status === 'completed' ? <CheckCircle2 size={15} /> : <Icon size={15} />}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenJob}
            className="truncate text-sm font-semibold text-slate-800 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
          >
            {followUp.company}
          </button>
          <span className="text-xs text-slate-400">·</span>
          <span className="truncate text-xs text-slate-500 dark:text-slate-400">{followUp.role}</span>
          <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {labelFor(FOLLOW_UP_TYPES, followUp.type)}
          </span>
          <span
            className={cn(
              'badge',
              followUp.status === 'completed'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : overdue
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                  : dueToday
                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
            )}
          >
            {followUp.status === 'completed'
              ? `Completed ${formatRelativeTime(followUp.completedAt ?? followUp.createdAt)}`
              : relativeDueDate(followUp.date)}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-400">
          Scheduled for {formatDate(followUp.date)}
          {followUp.notes ? ` — ${followUp.notes}` : ''}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
        {followUp.status === 'pending' && (
          <>
            <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={onComplete}>
              <CheckCircle2 size={13} /> Complete
            </button>
            <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={onReschedule}>
              <Pencil size={13} /> Reschedule
            </button>
          </>
        )}
        <button
          type="button"
          className="icon-btn h-7 w-7"
          onClick={onOpenJob}
          aria-label={`Open ${followUp.company}`}
          title="Open job"
        >
          <ExternalLink size={14} />
        </button>
        <button
          type="button"
          className="icon-btn h-7 w-7 hover:text-rose-600 dark:hover:text-rose-400"
          onClick={onDelete}
          aria-label="Delete follow-up"
          title="Delete follow-up"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}

export default function FollowUps() {
  const { followups, completeFollowUp, deleteFollowUp } = useData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState<{ followUp?: FollowUp } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<FollowUp | null>(null)

  const groups = useMemo(() => {
    const today = todayISO()
    const pending = followups
      .filter((followup) => followup.status === 'pending')
      .sort((a, b) => a.date.localeCompare(b.date))
    const completed = followups
      .filter((followup) => followup.status === 'completed')
      .sort((a, b) =>
        (b.completedAt ?? b.createdAt).localeCompare(a.completedAt ?? a.createdAt),
      )
    return {
      overdue: pending.filter((followup) => followup.date < today),
      today: pending.filter((followup) => followup.date === today),
      upcoming: pending.filter((followup) => followup.date > today),
      completed,
    }
  }, [followups])

  const sections = [
    {
      key: 'overdue',
      title: 'Overdue',
      items: groups.overdue,
      hint: 'These need your attention first.',
    },
    { key: 'today', title: 'Due today', items: groups.today, hint: 'Follow up before the day ends.' },
    { key: 'upcoming', title: 'Upcoming', items: groups.upcoming, hint: 'Scheduled for later.' },
    { key: 'completed', title: 'Completed', items: groups.completed, hint: 'Done and dusted.' },
  ]

  function renderCard(followUp: FollowUp) {
    return (
      <FollowUpCard
        key={followUp.id}
        followUp={followUp}
        onComplete={() => {
          void completeFollowUp(followUp)
          showToast('Follow-up completed.')
        }}
        onReschedule={() => setForm({ followUp })}
        onDelete={() => setPendingDelete(followUp)}
        onOpenJob={() => navigate(`/applications?job=${followUp.jobId}`)}
      />
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-3 sm:p-4">
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Follow-ups</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {groups.overdue.length + groups.today.length} due now ·{' '}
            {groups.upcoming.length} upcoming · {groups.completed.length} completed
          </p>
        </div>
        <button type="button" className="btn-primary ml-auto" onClick={() => setForm({})}>
          <Plus size={15} /> Schedule follow-up
        </button>
      </div>

      {followups.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No follow-ups scheduled"
          description="Schedule a reminder from any job to keep your applications moving."
          action={
            <button type="button" className="btn-primary" onClick={() => setForm({})}>
              <Plus size={15} /> Schedule your first follow-up
            </button>
          }
        />
      ) : (
        sections.map((section) => (
          <section key={section.key} className="space-y-2">
            <div className="flex items-baseline gap-2">
              <h2 className="text-sm font-semibold">{section.title}</h2>
              <span
                className={cn(
                  'rounded-full px-1.5 text-[11px] font-semibold',
                  section.key === 'overdue'
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300'
                    : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
                )}
              >
                {section.items.length}
              </span>
              <span className="text-[11px] text-slate-400">{section.hint}</span>
            </div>
            {section.items.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 px-3 py-3 text-xs text-slate-400 dark:border-slate-800">
                Nothing here.
              </p>
            ) : (
              <div className="space-y-2">{section.items.map(renderCard)}</div>
            )}
          </section>
        ))
      )}

      {form && (
        <FollowUpForm existing={form.followUp} onClose={() => setForm(null)} />
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete follow-up?"
        message={
          pendingDelete
            ? `Remove the follow-up for ${pendingDelete.company}? This cannot be undone.`
            : ''
        }
        onConfirm={() => {
          if (!pendingDelete) return
          void deleteFollowUp(pendingDelete)
          showToast('Follow-up deleted.')
        }}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
