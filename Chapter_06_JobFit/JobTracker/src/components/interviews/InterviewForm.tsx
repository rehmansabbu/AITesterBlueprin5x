import { useState } from 'react'
import type { Interview, InterviewStatus, InterviewType } from '../../types'
import { useData, type InterviewInput } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../../utils/constants'
import { timezoneLabel } from '../../utils/date'
import Modal from '../ui/Modal'
import { Field, Input, Select, TextArea } from '../ui/fields'

interface InterviewFormProps {
  onClose: () => void
  existing?: Interview
  initialJobId?: string
}

export default function InterviewForm({ onClose, existing, initialJobId }: InterviewFormProps) {
  const { jobs, saveInterview } = useData()
  const { showToast } = useToast()
  const [form, setForm] = useState({
    jobId: existing?.jobId ?? initialJobId ?? '',
    round: existing?.round ?? '',
    type: existing?.type ?? ('technical' as InterviewType),
    dateTime: existing?.dateTime ?? '',
    timezone: existing?.timezone ?? timezoneLabel(),
    interviewer: existing?.interviewer ?? '',
    meetingLink: existing?.meetingLink ?? '',
    duration: existing?.duration != null ? String(existing.duration) : '',
    status: existing?.status ?? ('scheduled' as InterviewStatus),
    prepNotes: existing?.prepNotes ?? '',
    topics: existing?.topics ?? '',
    questions: existing?.questions ?? '',
    feedback: existing?.feedback ?? '',
    result: existing?.result ?? '',
    nextRoundDate: existing?.nextRoundDate ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const sortedJobs = [...jobs].sort((a, b) => a.companyName.localeCompare(b.companyName))

  async function submit() {
    if (saving) return
    const nextErrors: Record<string, string> = {}
    if (!form.jobId) nextErrors.jobId = 'Choose the job this interview belongs to.'
    if (!form.round.trim()) nextErrors.round = 'Give this round a name.'
    if (!form.dateTime) nextErrors.dateTime = 'Choose the interview date and time.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const payload: InterviewInput = {
        jobId: form.jobId,
        round: form.round.trim(),
        type: form.type,
        dateTime: form.dateTime,
        timezone: form.timezone.trim() || timezoneLabel(),
        interviewer: form.interviewer.trim() || undefined,
        meetingLink: form.meetingLink.trim() || undefined,
        duration: form.duration ? Number(form.duration) : undefined,
        status: form.status,
        prepNotes: form.prepNotes.trim() || undefined,
        topics: form.topics.trim() || undefined,
        questions: form.questions.trim() || undefined,
        feedback: form.feedback.trim() || undefined,
        result: form.result.trim() || undefined,
        nextRoundDate: form.nextRoundDate || undefined,
      }
      await saveInterview(payload, existing)
      showToast(existing ? 'Interview updated.' : 'Interview scheduled.')
      onClose()
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save the interview.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const detailsClass =
    'rounded-lg border border-slate-200 dark:border-slate-800 [&>summary]:cursor-pointer [&>summary]:list-none'

  return (
    <Modal
      open
      onClose={onClose}
      title={existing ? 'Edit interview' : 'Add interview'}
      description="Track every round, preparation notes, and feedback in one place."
      side
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={() => void submit()} disabled={saving}>
            {existing ? 'Save interview' : 'Add interview'}
          </button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <Field label="Job" htmlFor="interview-job" required error={errors.jobId}>
          <Select
            id="interview-job"
            value={form.jobId}
            onChange={(event) => update('jobId', event.target.value)}
          >
            <option value="">Select a job</option>
            {sortedJobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.companyName} — {job.jobTitle}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Round" htmlFor="interview-round" required error={errors.round}>
            <Input
              id="interview-round"
              value={form.round}
              onChange={(event) => update('round', event.target.value)}
              placeholder="Round 2 — Technical"
            />
          </Field>
          <Field label="Interview type" htmlFor="interview-type">
            <Select
              id="interview-type"
              value={form.type}
              onChange={(event) => update('type', event.target.value as InterviewType)}
            >
              {INTERVIEW_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Date & time" htmlFor="interview-datetime" required error={errors.dateTime}>
            <Input
              id="interview-datetime"
              type="datetime-local"
              value={form.dateTime}
              onChange={(event) => update('dateTime', event.target.value)}
            />
          </Field>
          <Field label="Timezone" htmlFor="interview-timezone">
            <Input
              id="interview-timezone"
              value={form.timezone}
              onChange={(event) => update('timezone', event.target.value)}
              placeholder="Asia/Kolkata"
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Interviewer" htmlFor="interview-interviewer">
            <Input
              id="interview-interviewer"
              value={form.interviewer}
              onChange={(event) => update('interviewer', event.target.value)}
              placeholder="Rahul Sethi"
            />
          </Field>
          <Field label="Duration (minutes)" htmlFor="interview-duration">
            <Input
              id="interview-duration"
              inputMode="numeric"
              value={form.duration}
              onChange={(event) => update('duration', event.target.value)}
              placeholder="60"
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Meeting link" htmlFor="interview-link">
            <Input
              id="interview-link"
              type="url"
              value={form.meetingLink}
              onChange={(event) => update('meetingLink', event.target.value)}
              placeholder="https://meet.example.com/..."
            />
          </Field>
          <Field label="Status" htmlFor="interview-status">
            <Select
              id="interview-status"
              value={form.status}
              onChange={(event) => update('status', event.target.value as InterviewStatus)}
            >
              {INTERVIEW_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Preparation notes" htmlFor="interview-prep">
          <TextArea
            id="interview-prep"
            rows={3}
            value={form.prepNotes}
            onChange={(event) => update('prepNotes', event.target.value)}
            placeholder="Review the system design doc, practice Playwright fixtures..."
          />
        </Field>

        <details className={detailsClass}>
          <summary className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Topics, questions &amp; feedback
            <span className="text-[11px] text-slate-400">Optional</span>
          </summary>
          <div className="space-y-3 border-t border-slate-100 px-3 py-3 dark:border-slate-800">
            <Field label="Topics to study" htmlFor="interview-topics">
              <TextArea
                id="interview-topics"
                rows={2}
                value={form.topics}
                onChange={(event) => update('topics', event.target.value)}
                placeholder="Automation architecture, flaky test strategies"
              />
            </Field>
            <Field label="Questions asked" htmlFor="interview-questions">
              <TextArea
                id="interview-questions"
                rows={2}
                value={form.questions}
                onChange={(event) => update('questions', event.target.value)}
                placeholder="What was asked in the interview?"
              />
            </Field>
            <Field label="Feedback" htmlFor="interview-feedback">
              <TextArea
                id="interview-feedback"
                rows={2}
                value={form.feedback}
                onChange={(event) => update('feedback', event.target.value)}
                placeholder="Your takeaway after the round."
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Result" htmlFor="interview-result">
                <Input
                  id="interview-result"
                  value={form.result}
                  onChange={(event) => update('result', event.target.value)}
                  placeholder="Advanced to next round"
                />
              </Field>
              <Field label="Next round date" htmlFor="interview-next">
                <Input
                  id="interview-next"
                  type="date"
                  value={form.nextRoundDate}
                  onChange={(event) => update('nextRoundDate', event.target.value)}
                />
              </Field>
            </div>
          </div>
        </details>
      </form>
    </Modal>
  )
}
