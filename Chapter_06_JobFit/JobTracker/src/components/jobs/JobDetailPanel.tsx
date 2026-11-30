import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Mail,
  Pencil,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react'
import type { FollowUp, Job, Status } from '../../types'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import {
  EMPLOYMENT_TYPES,
  FOLLOW_UP_TYPES,
  INTERVIEW_STATUSES,
  INTERVIEW_TYPES,
  STATUSES,
  WORK_MODES,
  labelFor,
} from '../../utils/constants'
import {
  daysSince,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  relativeDueDate,
} from '../../utils/date'
import { formatSalary } from '../../utils/format'
import Modal from '../ui/Modal'
import ConfirmDialog from '../ui/ConfirmDialog'
import { PriorityBadge } from '../ui/Badges'
import { CompanyAvatar } from './JobCard'
import FollowUpForm from '../followups/FollowUpForm'

interface JobDetailPanelProps {
  jobId: string
  onClose: () => void
  onEdit: (job: Job) => void
}

function InfoRow({ label, value, href }: { label: string; value?: ReactNode; href?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 break-words text-sm text-slate-700 dark:text-slate-200">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {value || href}
          </a>
        ) : (
          value || '—'
        )}
      </dd>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-slate-200 pt-4 dark:border-slate-800">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {title}
      </h3>
      {children}
    </section>
  )
}

export default function JobDetailPanel({ jobId, onClose, onEdit }: JobDetailPanelProps) {
  const {
    jobs,
    followups,
    interviews,
    activities,
    setJobStatus,
    deleteJob,
    addJobNote,
    completeFollowUp,
    deleteFollowUp,
  } = useData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [followUpForm, setFollowUpForm] = useState<'new' | FollowUp | null>(null)
  const [followUpToDelete, setFollowUpToDelete] = useState<FollowUp | null>(null)

  const job = jobs.find((item) => item.id === jobId)
  if (!job) return null

  const jobFollowups = followups
    .filter((item) => item.jobId === job.id)
    .sort((a, b) => b.date.localeCompare(a.date))
  const jobInterviews = interviews
    .filter((item) => item.jobId === job.id)
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime))
  const timeline = activities.filter((item) => item.jobId === job.id).slice(0, 12)
  const notes = [...(job.noteEntries ?? [])].reverse()
  const appliedDays = daysSince(job.dateApplied)
  const pendingFollowUps = jobFollowups.filter((item) => item.status === 'pending')

  async function changeStatus(status: Status) {
    await setJobStatus(job!, status)
    showToast(`Moved to ${STATUSES.find((item) => item.value === status)?.label}.`)
  }

  async function submitNote() {
    if (!noteText.trim() || savingNote) return
    setSavingNote(true)
    try {
      await addJobNote(job!.id, noteText)
      setNoteText('')
      showToast('Note added.')
    } finally {
      setSavingNote(false)
    }
  }

  async function removeJob() {
    await deleteJob(job!)
    showToast('Job deleted.')
    onClose()
  }

  return (
    <>
      <Modal
        open
        side
        onClose={onClose}
        title={job.jobTitle}
        description={job.companyName}
        footer={
          <>
            <button
              type="button"
              className="btn-danger-ghost mr-auto"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={15} />
              Delete
            </button>
            <button type="button" className="btn-secondary" onClick={() => onEdit(job)}>
              <Pencil size={15} />
              Edit
            </button>
            <button type="button" className="btn-primary" onClick={onClose}>
              Close
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3">
          <CompanyAvatar name={job.companyName} className="h-12 w-12 text-sm" />
          <div className="min-w-0 flex-1">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {job.companyName}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{job.jobTitle}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <PriorityBadge priority={job.priority} />
              {appliedDays !== null && (
                <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {appliedDays === 0 ? 'Applied today' : `${appliedDays} days since applied`}
                </span>
              )}
            </div>
          </div>
          {job.jobUrl && (
            <a
              href={job.jobUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              aria-label="Open job posting"
            >
              <ExternalLink size={14} />
              Posting
            </a>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="min-w-[160px] flex-1">
            <label className="label" htmlFor="detail-status">
              Status
            </label>
            <select
              id="detail-status"
              className="input"
              value={job.status}
              onChange={(event) => void changeStatus(event.target.value as Status)}
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Date applied</p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
              {formatDate(job.dateApplied)}
            </p>
          </div>
          {pendingFollowUps[0] && (
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Next follow-up
              </p>
              <p className="mt-1 text-sm text-amber-600 dark:text-amber-400">
                {relativeDueDate(pendingFollowUps[0].date)}
              </p>
            </div>
          )}
          <button type="button" className="btn-secondary ml-auto" onClick={() => setFollowUpForm('new')}>
            <CalendarClock size={14} />
            Schedule follow-up
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <Section title="Job information">
            <dl className="grid gap-3 sm:grid-cols-2">
              <InfoRow label="Location" value={job.location} />
              <InfoRow label="Work mode" value={labelFor(WORK_MODES, job.workMode)} />
              <InfoRow label="Employment type" value={labelFor(EMPLOYMENT_TYPES, job.employmentType)} />
              <InfoRow label="Salary" value={formatSalary(job)} />
              <InfoRow label="Source" value={job.jobSource} />
              <InfoRow label="Company website" value={job.companyWebsite} href={job.companyWebsite} />
            </dl>
            {job.jobDescription && (
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-600 whitespace-pre-line dark:bg-slate-950/50 dark:text-slate-300">
                {job.jobDescription}
              </div>
            )}
            {(job.tags ?? []).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(job.tags ?? []).map((tag) => (
                  <span
                    key={tag}
                    className="badge bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </Section>

          <Section title="Application information">
            <dl className="grid gap-3 sm:grid-cols-2">
              <InfoRow label="Date added" value={formatDate(job.createdAt.slice(0, 10))} />
              <InfoRow label="Date applied" value={formatDate(job.dateApplied)} />
              <InfoRow label="Resume used" value={job.resumeName} />
              <InfoRow
                label="Recruiter"
                value={job.recruiterName}
                href={job.recruiterEmail ? `mailto:${job.recruiterEmail}` : undefined}
              />
              <InfoRow
                label="Recruiter email"
                value={
                  job.recruiterEmail ? (
                    <span className="inline-flex items-center gap-1">
                      <Mail size={12} /> {job.recruiterEmail}
                    </span>
                  ) : undefined
                }
                href={job.recruiterEmail ? `mailto:${job.recruiterEmail}` : undefined}
              />
              <InfoRow
                label="Recruiter phone"
                value={
                  job.recruiterPhone ? (
                    <span className="inline-flex items-center gap-1">
                      <Phone size={12} /> {job.recruiterPhone}
                    </span>
                  ) : undefined
                }
                href={job.recruiterPhone ? `tel:${job.recruiterPhone}` : undefined}
              />
              <InfoRow label="Referral" value={job.referralName} />
            </dl>
          </Section>

          <Section title="Follow-ups">
            {jobFollowups.length === 0 ? (
              <p className="text-sm text-slate-400">No follow-ups scheduled.</p>
            ) : (
              <ul className="space-y-2">
                {jobFollowups.map((followUp) => (
                  <li
                    key={followUp.id}
                    className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {formatDate(followUp.date)}
                      </span>
                      <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {labelFor(FOLLOW_UP_TYPES, followUp.type)}
                      </span>
                      <span
                        className={
                          followUp.status === 'completed'
                            ? 'badge bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : followUp.date < new Date().toISOString().slice(0, 10)
                              ? 'badge bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                              : 'badge bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                        }
                      >
                        {followUp.status === 'completed'
                          ? 'Completed'
                          : relativeDueDate(followUp.date)}
                      </span>
                      <span className="ml-auto flex items-center gap-1">
                        {followUp.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="btn-ghost px-2 py-1 text-xs"
                              onClick={() => void completeFollowUp(followUp)}
                            >
                              <CheckCircle2 size={13} /> Complete
                            </button>
                            <button
                              type="button"
                              className="btn-ghost px-2 py-1 text-xs"
                              onClick={() => setFollowUpForm(followUp)}
                            >
                              Reschedule
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="icon-btn h-7 w-7 hover:text-rose-600"
                          onClick={() => setFollowUpToDelete(followUp)}
                          aria-label="Delete follow-up"
                        >
                          <Trash2 size={13} />
                        </button>
                      </span>
                    </div>
                    {followUp.notes && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {followUp.notes}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Interviews">
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                className="btn-secondary text-xs"
                onClick={() => navigate(`/interviews?job=${job.id}&new=1`)}
              >
                <Plus size={13} />
                Add interview
              </button>
            </div>
            {jobInterviews.length === 0 ? (
              <p className="text-sm text-slate-400">No interview rounds yet.</p>
            ) : (
              <ul className="space-y-2">
                {jobInterviews.map((interview) => (
                  <li
                    key={interview.id}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <CalendarDays size={14} className="text-slate-400" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      {interview.round}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {labelFor(INTERVIEW_TYPES, interview.type)} · {formatDateTime(interview.dateTime)}
                    </span>
                    <span className="badge ml-auto bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {labelFor(INTERVIEW_STATUSES, interview.status)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Notes">
            <div className="flex flex-col gap-2 sm:flex-row">
              <textarea
                className="input min-h-[42px] flex-1"
                rows={2}
                value={noteText}
                onChange={(event) => setNoteText(event.target.value)}
                placeholder="Add a timestamped note..."
                aria-label="New note"
              />
              <button
                type="button"
                className="btn-secondary self-end"
                disabled={!noteText.trim() || savingNote}
                onClick={() => void submitNote()}
              >
                <ClipboardList size={14} />
                Add note
              </button>
            </div>
            {job.notes && (
              <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-950/50 dark:text-slate-300">
                {job.notes}
              </p>
            )}
            <ul className="mt-3 space-y-2">
              {notes.map((note) => (
                <li key={note.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <p className="text-sm text-slate-700 dark:text-slate-200">{note.text}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{formatRelativeTime(note.createdAt)}</p>
                </li>
              ))}
              {notes.length === 0 && <li className="text-sm text-slate-400">No notes yet.</li>}
            </ul>
          </Section>

          <Section title="Activity timeline">
            {timeline.length === 0 ? (
              <p className="text-sm text-slate-400">No activity recorded yet.</p>
            ) : (
              <ol className="relative space-y-3 border-l border-slate-200 pl-4 dark:border-slate-800">
                {timeline.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-indigo-400" />
                    <p className="text-sm text-slate-700 dark:text-slate-200">{entry.message}</p>
                    <p className="text-[11px] text-slate-400">{formatRelativeTime(entry.at)}</p>
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this job?"
        message={`This will permanently remove ${job.companyName} — ${job.jobTitle} along with its follow-ups and interviews.`}
        onConfirm={() => void removeJob()}
        onClose={() => setConfirmDelete(false)}
      />

      <ConfirmDialog
        open={Boolean(followUpToDelete)}
        title="Delete follow-up?"
        message="This follow-up will be removed from the job timeline."
        onConfirm={() => {
          if (followUpToDelete) void deleteFollowUp(followUpToDelete)
        }}
        onClose={() => setFollowUpToDelete(null)}
      />

      {followUpForm && (
        <FollowUpForm
          existing={followUpForm === 'new' ? undefined : followUpForm}
          initialJobId={job.id}
          onClose={() => setFollowUpForm(null)}
        />
      )}
    </>
  )
}
