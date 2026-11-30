import { useState } from 'react'
import type { FollowUp, FollowUpType } from '../../types'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { FOLLOW_UP_TYPES } from '../../utils/constants'
import { todayISO } from '../../utils/date'
import Modal from '../ui/Modal'
import { Field, Input, Select, TextArea } from '../ui/fields'

interface FollowUpFormProps {
  onClose: () => void
  existing?: FollowUp
  initialJobId?: string
}

export default function FollowUpForm({ onClose, existing, initialJobId }: FollowUpFormProps) {
  const { jobs, saveFollowUp } = useData()
  const { showToast } = useToast()
  const [jobId, setJobId] = useState(existing?.jobId ?? initialJobId ?? '')
  const [date, setDate] = useState(existing?.date ?? todayISO())
  const [type, setType] = useState<FollowUpType>(existing?.type ?? 'email')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const sortedJobs = [...jobs].sort((a, b) => a.companyName.localeCompare(b.companyName))

  async function submit() {
    if (saving) return
    if (!jobId) {
      setError('Choose the job this follow-up belongs to.')
      return
    }
    if (!date) {
      setError('Choose a follow-up date.')
      return
    }
    setSaving(true)
    try {
      await saveFollowUp({ jobId, date, type, notes }, existing)
      showToast(existing ? 'Follow-up rescheduled.' : 'Follow-up scheduled.')
      onClose()
    } catch (saveError) {
      showToast(saveError instanceof Error ? saveError.message : 'Could not save the follow-up.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={existing ? 'Reschedule follow-up' : 'Schedule follow-up'}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={() => void submit()} disabled={saving}>
            {existing ? 'Save follow-up' : 'Schedule follow-up'}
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
        <Field label="Job" htmlFor="followup-job" required>
          <Select
            id="followup-job"
            value={jobId}
            onChange={(event) => {
              setJobId(event.target.value)
              setError('')
            }}
            disabled={Boolean(existing)}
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
          <Field label="Follow-up date" htmlFor="followup-date" required>
            <Input
              id="followup-date"
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value)
                setError('')
              }}
            />
          </Field>
          <Field label="Type" htmlFor="followup-type">
            <Select
              id="followup-type"
              value={type}
              onChange={(event) => setType(event.target.value as FollowUpType)}
            >
              {FOLLOW_UP_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Notes" htmlFor="followup-notes" hint="What do you need to follow up about?">
          <TextArea
            id="followup-notes"
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Ask the recruiter for an update on the next round."
          />
        </Field>
        {error && (
          <p className="text-xs font-medium text-rose-500" role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
