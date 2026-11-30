import { useEffect, useState } from 'react'
import { STATUSES, today } from '../statuses'

const field =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100'
const label = 'mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400'

export default function JobModal({ initial, resumes, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(() => ({
    company: initial.company ?? '',
    role: initial.role ?? '',
    url: initial.url ?? '',
    resume: initial.resume ?? '',
    dateApplied: initial.dateApplied ?? today(),
    salary: initial.salary ?? '',
    notes: initial.notes ?? '',
    status: initial.status ?? 'wishlist',
  }))
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }))

  function submit(event) {
    event.preventDefault()
    if (!form.company.trim() || !form.role.trim()) {
      setError('Company and role are required.')
      return
    }
    onSave({ ...form, company: form.company.trim(), role: form.role.trim() })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <form
        onSubmit={submit}
        onMouseDown={(event) => event.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-slate-900 sm:my-4 sm:mr-4 sm:h-auto sm:max-h-[calc(100%-2rem)] sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {onDelete ? 'Edit job' : 'Add job'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <div>
            <label className={label} htmlFor="company">Company *</label>
            <input id="company" className={field} value={form.company} onChange={update('company')} autoFocus />
          </div>
          <div>
            <label className={label} htmlFor="role">Role *</label>
            <input id="role" className={field} value={form.role} onChange={update('role')} />
          </div>
          <div>
            <label className={label} htmlFor="url">LinkedIn job URL</label>
            <input id="url" type="url" className={field} placeholder="https://www.linkedin.com/jobs/view/..."
              value={form.url} onChange={update('url')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label} htmlFor="resume">Resume used</label>
              <input id="resume" list="resume-options" className={field} placeholder="SDE_Resume_v3"
                value={form.resume} onChange={update('resume')} />
              <datalist id="resume-options">
                {resumes.map((resume) => <option key={resume} value={resume} />)}
              </datalist>
            </div>
            <div>
              <label className={label} htmlFor="dateApplied">Date applied</label>
              <input id="dateApplied" type="date" className={field} value={form.dateApplied}
                onChange={update('dateApplied')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label} htmlFor="salary">Salary range</label>
              <input id="salary" className={field} placeholder="₹25-30 LPA" value={form.salary}
                onChange={update('salary')} />
            </div>
            <div>
              <label className={label} htmlFor="status">Status</label>
              <select id="status" className={field} value={form.status} onChange={update('status')}>
                {STATUSES.map((status) => (
                  <option key={status.id} value={status.id}>{status.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={label} htmlFor="notes">Notes</label>
            <textarea id="notes" rows="3" className={field} placeholder="Recruiter, referral, next steps..."
              value={form.notes} onChange={update('notes')} />
          </div>
          {error && <p className="text-xs font-medium text-rose-500">{error}</p>}
        </div>

        <div className="flex items-center gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(initial)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
            >
              Delete
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={onClose}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
              Cancel
            </button>
            <button type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700">
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
