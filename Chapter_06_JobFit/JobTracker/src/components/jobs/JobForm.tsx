import { useState } from 'react'
import { CalendarClock, ChevronDown, Loader2 } from 'lucide-react'
import type { Job, JobInput, Priority, Status, WorkMode, EmploymentType } from '../../types'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import {
  EMPLOYMENT_TYPES,
  JOB_SOURCES,
  PRIORITIES,
  STATUSES,
  WORK_MODES,
} from '../../utils/constants'
import { parseTags } from '../../utils/format'
import { todayISO } from '../../utils/date'
import Modal from '../ui/Modal'
import { Field, Input, Select, TextArea } from '../ui/fields'

interface JobFormProps {
  onClose: () => void
  job?: Job
  defaultStatus?: Status
  onSaved?: (job: Job) => void
}

interface FormState {
  companyName: string
  jobTitle: string
  jobUrl: string
  location: string
  workMode: WorkMode | ''
  employmentType: EmploymentType | ''
  status: Status
  priority: Priority
  dateApplied: string
  resumeId: string
  jobSource: string
  salaryMin: string
  salaryMax: string
  salaryCurrency: string
  salaryPeriod: string
  recruiterName: string
  recruiterEmail: string
  recruiterPhone: string
  referralName: string
  followUpDate: string
  jobDescription: string
  notes: string
  tags: string
}

function initialState(job?: Job, defaultStatus: Status = 'wishlist'): FormState {
  return {
    companyName: job?.companyName ?? '',
    jobTitle: job?.jobTitle ?? '',
    jobUrl: job?.jobUrl ?? '',
    location: job?.location ?? '',
    workMode: job?.workMode ?? '',
    employmentType: job?.employmentType ?? '',
    status: job?.status ?? defaultStatus,
    priority: job?.priority ?? 'medium',
    dateApplied: job?.dateApplied ?? '',
    resumeId: job?.resumeId ?? '',
    jobSource: job?.jobSource ?? '',
    salaryMin: job?.salaryMin != null ? String(job.salaryMin) : '',
    salaryMax: job?.salaryMax != null ? String(job.salaryMax) : '',
    salaryCurrency: job?.salaryCurrency ?? '₹',
    salaryPeriod: job?.salaryPeriod ?? 'year',
    recruiterName: job?.recruiterName ?? '',
    recruiterEmail: job?.recruiterEmail ?? '',
    recruiterPhone: job?.recruiterPhone ?? '',
    referralName: job?.referralName ?? '',
    followUpDate: job?.followUpDate ?? '',
    jobDescription: job?.jobDescription ?? '',
    notes: job?.notes ?? '',
    tags: (job?.tags ?? []).join(', '),
  }
}

export default function JobForm({ onClose, job, defaultStatus, onSaved }: JobFormProps) {
  const { saveJob, resumes } = useData()
  const { showToast } = useToast()
  const [form, setForm] = useState<FormState>(() => initialState(job, defaultStatus))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  function validate(requireFollowUp: boolean): boolean {
    const next: Record<string, string> = {}
    if (!form.companyName.trim()) next.companyName = 'Company name is required.'
    if (!form.jobTitle.trim()) next.jobTitle = 'Job title is required.'
    if (form.jobUrl && !/^https?:\/\//i.test(form.jobUrl.trim())) {
      next.jobUrl = 'Enter a full URL starting with http:// or https://.'
    }
    if (form.recruiterEmail && !/^\S+@\S+\.\S+$/.test(form.recruiterEmail.trim())) {
      next.recruiterEmail = 'Enter a valid email address.'
    }
    const min = form.salaryMin ? Number(form.salaryMin) : undefined
    const max = form.salaryMax ? Number(form.salaryMax) : undefined
    if (min !== undefined && Number.isNaN(min)) next.salaryMin = 'Enter a number.'
    if (max !== undefined && Number.isNaN(max)) next.salaryMax = 'Enter a number.'
    if (min !== undefined && max !== undefined && !Number.isNaN(min) && !Number.isNaN(max) && min > max) {
      next.salaryMax = 'Maximum must be greater than minimum.'
    }
    if (requireFollowUp && !form.followUpDate) {
      next.followUpDate = 'Choose a follow-up date first.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function submit(requireFollowUp = false) {
    if (saving || !validate(requireFollowUp)) return
    setSaving(true)
    try {
      const resume = resumes.find((item) => item.id === form.resumeId)
      const payload: JobInput = {
        companyName: form.companyName.trim(),
        jobTitle: form.jobTitle.trim(),
        status: form.status,
        priority: form.priority,
        jobUrl: form.jobUrl.trim() || undefined,
        location: form.location.trim() || undefined,
        workMode: form.workMode || undefined,
        employmentType: form.employmentType || undefined,
        dateApplied: form.dateApplied || undefined,
        resumeId: form.resumeId || undefined,
        resumeName: resume?.name,
        jobSource: form.jobSource || undefined,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        salaryCurrency: form.salaryCurrency.trim() || undefined,
        salaryPeriod: form.salaryPeriod || undefined,
        recruiterName: form.recruiterName.trim() || undefined,
        recruiterEmail: form.recruiterEmail.trim() || undefined,
        recruiterPhone: form.recruiterPhone.trim() || undefined,
        referralName: form.referralName.trim() || undefined,
        followUpDate: form.followUpDate || undefined,
        followUpStatus: form.followUpDate
          ? form.status === 'offer' || form.status === 'rejected'
            ? job?.followUpStatus
            : 'pending'
          : job?.followUpStatus,
        jobDescription: form.jobDescription.trim() || undefined,
        notes: form.notes.trim() || undefined,
        tags: parseTags(form.tags),
      }

      const saved = await saveJob(payload, job)
      showToast(job ? 'Job updated.' : 'Job saved to your board.')
      onSaved?.(saved)
      onClose()
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save this job.', 'error')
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
      title={job ? 'Edit job' : 'Add a job'}
      description={job ? 'Update the details of this opportunity.' : 'Track a new opportunity. Only company and role are required.'}
      side
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void submit(true)}
            disabled={saving}
          >
            <CalendarClock size={15} />
            Save &amp; schedule follow-up
          </button>
          <button type="button" className="btn-primary" onClick={() => void submit(false)} disabled={saving}>
            {saving && <Loader2 size={15} className="animate-spin" />}
            {job ? 'Save changes' : 'Save job'}
          </button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          void submit(false)
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Company name" htmlFor="companyName" required error={errors.companyName}>
            <Input
              id="companyName"
              autoFocus
              value={form.companyName}
              onChange={(event) => update('companyName', event.target.value)}
              placeholder="Acme Cloud"
              aria-invalid={Boolean(errors.companyName)}
            />
          </Field>
          <Field label="Job title" htmlFor="jobTitle" required error={errors.jobTitle}>
            <Input
              id="jobTitle"
              value={form.jobTitle}
              onChange={(event) => update('jobTitle', event.target.value)}
              placeholder="Senior SDET"
              aria-invalid={Boolean(errors.jobTitle)}
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Job URL" htmlFor="jobUrl" error={errors.jobUrl}>
            <Input
              id="jobUrl"
              type="url"
              value={form.jobUrl}
              onChange={(event) => update('jobUrl', event.target.value)}
              placeholder="https://linkedin.com/jobs/..."
            />
          </Field>
          <Field label="Location" htmlFor="location">
            <Input
              id="location"
              value={form.location}
              onChange={(event) => update('location', event.target.value)}
              placeholder="Bengaluru, India"
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Status" htmlFor="status">
            <Select
              id="status"
              value={form.status}
              onChange={(event) => {
                const status = event.target.value as Status
                setForm((prev) => ({
                  ...prev,
                  status,
                  dateApplied:
                    status === 'wishlist'
                      ? prev.dateApplied
                      : prev.dateApplied || todayISO(),
                }))
              }}
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Priority" htmlFor="priority">
            <Select
              id="priority"
              value={form.priority}
              onChange={(event) => update('priority', event.target.value as Priority)}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority.value} value={priority.value}>
                  {priority.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Date applied" htmlFor="dateApplied">
            <Input
              id="dateApplied"
              type="date"
              value={form.dateApplied}
              onChange={(event) => update('dateApplied', event.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Work mode" htmlFor="workMode">
            <Select
              id="workMode"
              value={form.workMode}
              onChange={(event) => update('workMode', event.target.value as WorkMode | '')}
            >
              <option value="">Not specified</option>
              {WORK_MODES.map((mode) => (
                <option key={mode.value} value={mode.value}>
                  {mode.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Employment type" htmlFor="employmentType">
            <Select
              id="employmentType"
              value={form.employmentType}
              onChange={(event) =>
                update('employmentType', event.target.value as EmploymentType | '')
              }
            >
              <option value="">Not specified</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <details className={detailsClass}>
          <summary className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Application details
            <ChevronDown size={15} className="text-slate-400" />
          </summary>
          <div className="grid gap-3 border-t border-slate-100 px-3 py-3 dark:border-slate-800 sm:grid-cols-2">
            <Field label="Resume used" htmlFor="resumeId">
              <Select
                id="resumeId"
                value={form.resumeId}
                onChange={(event) => update('resumeId', event.target.value)}
              >
                <option value="">No resume linked</option>
                {resumes.map((resume) => (
                  <option key={resume.id} value={resume.id}>
                    {resume.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Job source" htmlFor="jobSource">
              <Input
                id="jobSource"
                list="job-source-options"
                value={form.jobSource}
                onChange={(event) => update('jobSource', event.target.value)}
                placeholder="LinkedIn"
              />
              <datalist id="job-source-options">
                {JOB_SOURCES.map((source) => (
                  <option key={source} value={source} />
                ))}
              </datalist>
            </Field>
            <Field label="Salary min" htmlFor="salaryMin" error={errors.salaryMin}>
              <Input
                id="salaryMin"
                inputMode="numeric"
                value={form.salaryMin}
                onChange={(event) => update('salaryMin', event.target.value)}
                placeholder="1800000"
              />
            </Field>
            <Field label="Salary max" htmlFor="salaryMax" error={errors.salaryMax}>
              <Input
                id="salaryMax"
                inputMode="numeric"
                value={form.salaryMax}
                onChange={(event) => update('salaryMax', event.target.value)}
                placeholder="2400000"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Currency" htmlFor="salaryCurrency">
                <Input
                  id="salaryCurrency"
                  value={form.salaryCurrency}
                  onChange={(event) => update('salaryCurrency', event.target.value)}
                  placeholder="₹"
                />
              </Field>
              <Field label="Period" htmlFor="salaryPeriod">
                <Select
                  id="salaryPeriod"
                  value={form.salaryPeriod}
                  onChange={(event) => update('salaryPeriod', event.target.value)}
                >
                  <option value="year">Per year</option>
                  <option value="month">Per month</option>
                  <option value="hour">Per hour</option>
                </Select>
              </Field>
            </div>
          </div>
        </details>

        <details className={detailsClass}>
          <summary className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Contact &amp; referral
            <ChevronDown size={15} className="text-slate-400" />
          </summary>
          <div className="grid gap-3 border-t border-slate-100 px-3 py-3 dark:border-slate-800 sm:grid-cols-2">
            <Field label="Recruiter name" htmlFor="recruiterName">
              <Input
                id="recruiterName"
                value={form.recruiterName}
                onChange={(event) => update('recruiterName', event.target.value)}
                placeholder="Priya Nair"
              />
            </Field>
            <Field label="Recruiter email" htmlFor="recruiterEmail" error={errors.recruiterEmail}>
              <Input
                id="recruiterEmail"
                type="email"
                value={form.recruiterEmail}
                onChange={(event) => update('recruiterEmail', event.target.value)}
                placeholder="priya@example.com"
              />
            </Field>
            <Field label="Recruiter phone" htmlFor="recruiterPhone">
              <Input
                id="recruiterPhone"
                value={form.recruiterPhone}
                onChange={(event) => update('recruiterPhone', event.target.value)}
                placeholder="+91 98765 43210"
              />
            </Field>
            <Field label="Referral contact" htmlFor="referralName">
              <Input
                id="referralName"
                value={form.referralName}
                onChange={(event) => update('referralName', event.target.value)}
                placeholder="Arjun Mehta"
              />
            </Field>
          </div>
        </details>

        <details className={detailsClass} open={Boolean(form.followUpDate)}>
          <summary className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Follow-up
            <ChevronDown size={15} className="text-slate-400" />
          </summary>
          <div className="border-t border-slate-100 px-3 py-3 dark:border-slate-800">
            <Field
              label="Follow-up date"
              htmlFor="followUpDate"
              error={errors.followUpDate}
              hint="Saves a pending follow-up you can complete or reschedule from the Follow-ups page."
            >
              <Input
                id="followUpDate"
                type="date"
                value={form.followUpDate}
                onChange={(event) => update('followUpDate', event.target.value)}
              />
            </Field>
          </div>
        </details>

        <details className={detailsClass}>
          <summary className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Description &amp; notes
            <ChevronDown size={15} className="text-slate-400" />
          </summary>
          <div className="space-y-3 border-t border-slate-100 px-3 py-3 dark:border-slate-800">
            <Field label="Job description" htmlFor="jobDescription">
              <TextArea
                id="jobDescription"
                rows={4}
                value={form.jobDescription}
                onChange={(event) => update('jobDescription', event.target.value)}
                placeholder="Paste the job description or key responsibilities."
              />
            </Field>
            <Field label="Personal notes" htmlFor="notes">
              <TextArea
                id="notes"
                rows={3}
                value={form.notes}
                onChange={(event) => update('notes', event.target.value)}
                placeholder="Recruiter conversations, referral details, next steps..."
              />
            </Field>
            <Field label="Tags" htmlFor="tags" hint="Separate tags with commas.">
              <Input
                id="tags"
                value={form.tags}
                onChange={(event) => update('tags', event.target.value)}
                placeholder="remote, playwright, api"
              />
            </Field>
          </div>
        </details>
      </form>
    </Modal>
  )
}
