import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import type { Resume } from '../types'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../utils/date'
import { cn } from '../utils/format'
import Modal from '../components/ui/Modal'
import { Field, Input, TextArea } from '../components/ui/fields'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

function ResumeForm({ existing, onClose }: { existing?: Resume; onClose: () => void }) {
  const { saveResume } = useData()
  const { showToast } = useToast()
  const [form, setForm] = useState({
    name: existing?.name ?? '',
    fileName: existing?.fileName ?? '',
    targetRole: existing?.targetRole ?? '',
    version: existing?.version ?? '',
    skillsFocus: existing?.skillsFocus ?? '',
    notes: existing?.notes ?? '',
    preferred: existing?.preferred ?? false,
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit() {
    if (saving) return
    if (!form.name.trim()) {
      setError('Resume name is required.')
      return
    }
    setSaving(true)
    try {
      await saveResume(
        {
          name: form.name.trim(),
          fileName: form.fileName.trim() || undefined,
          targetRole: form.targetRole.trim() || undefined,
          version: form.version.trim() || undefined,
          skillsFocus: form.skillsFocus.trim() || undefined,
          notes: form.notes.trim() || undefined,
          preferred: form.preferred,
        },
        existing,
      )
      showToast(existing ? 'Resume updated.' : 'Resume added.')
      onClose()
    } catch (saveError) {
      showToast(saveError instanceof Error ? saveError.message : 'Could not save the resume.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={existing ? 'Edit resume' : 'Add resume'}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={() => void submit()} disabled={saving}>
            {existing ? 'Save changes' : 'Add resume'}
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
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Resume name" htmlFor="resume-name" required error={error}>
            <Input
              id="resume-name"
              autoFocus
              value={form.name}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, name: event.target.value }))
                setError('')
              }}
              placeholder="QA_Lead_Resume"
            />
          </Field>
          <Field label="File name" htmlFor="resume-file">
            <Input
              id="resume-file"
              value={form.fileName}
              onChange={(event) => setForm((prev) => ({ ...prev, fileName: event.target.value }))}
              placeholder="qa-lead-2026.pdf"
            />
          </Field>
          <Field label="Target role" htmlFor="resume-role">
            <Input
              id="resume-role"
              value={form.targetRole}
              onChange={(event) => setForm((prev) => ({ ...prev, targetRole: event.target.value }))}
              placeholder="QA Lead / SDET"
            />
          </Field>
          <Field label="Version" htmlFor="resume-version">
            <Input
              id="resume-version"
              value={form.version}
              onChange={(event) => setForm((prev) => ({ ...prev, version: event.target.value }))}
              placeholder="v4"
            />
          </Field>
        </div>
        <Field label="Skills focus" htmlFor="resume-skills">
          <Input
            id="resume-skills"
            value={form.skillsFocus}
            onChange={(event) => setForm((prev) => ({ ...prev, skillsFocus: event.target.value }))}
            placeholder="Automation, Playwright, API testing, leadership"
          />
        </Field>
        <Field label="Notes" htmlFor="resume-notes">
          <TextArea
            id="resume-notes"
            rows={3}
            value={form.notes}
            onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            placeholder="When should you use this version?"
          />
        </Field>
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={form.preferred}
            onChange={(event) => setForm((prev) => ({ ...prev, preferred: event.target.checked }))}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Mark as preferred resume
        </label>
        <p className="text-[11px] text-slate-400">
          Resume files are not uploaded. CareerFlow stores version metadata only, so it stays fully
          local and fast.
        </p>
      </form>
    </Modal>
  )
}

export default function Resumes() {
  const { resumes, jobs, saveResume, deleteResume } = useData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState<{ resume?: Resume } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Resume | null>(null)

  const usage = useMemo(() => {
    const map = new Map<string, number>()
    for (const job of jobs) {
      if (!job.resumeId) continue
      map.set(job.resumeId, (map.get(job.resumeId) ?? 0) + 1)
    }
    return map
  }, [jobs])

  async function makePreferred(resume: Resume) {
    await saveResume(
      {
        name: resume.name,
        fileName: resume.fileName,
        targetRole: resume.targetRole,
        version: resume.version,
        skillsFocus: resume.skillsFocus,
        notes: resume.notes,
        preferred: true,
      },
      resume,
    )
    showToast(`${resume.name} marked as preferred.`)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-3 sm:p-4">
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Resume Library</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {resumes.length} versions · used across {jobs.filter((job) => job.resumeId).length}{' '}
            applications
          </p>
        </div>
        <button type="button" className="btn-primary ml-auto" onClick={() => setForm({})}>
          <Plus size={15} /> Add resume
        </button>
      </div>

      {resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes yet"
          description="Track your resume versions, then link one to every application."
          action={
            <button type="button" className="btn-primary" onClick={() => setForm({})}>
              <Plus size={15} /> Add your first resume
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {resumes.map((resume) => {
            const count = usage.get(resume.id) ?? 0
            return (
              <article key={resume.id} className="card flex flex-col p-4">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                    <FileText size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <h2 className="truncate text-sm font-semibold">{resume.name}</h2>
                      {resume.preferred && (
                        <span className="badge bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                          Preferred
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-400">
                      {[resume.targetRole, resume.version ? `Version ${resume.version}` : '']
                        .filter(Boolean)
                        .join(' · ') || 'No target role set'}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      className={cn(
                        'icon-btn h-7 w-7',
                        resume.preferred && 'text-amber-500 hover:text-amber-600',
                      )}
                      onClick={() => void makePreferred(resume)}
                      aria-label={`Mark ${resume.name} as preferred`}
                      title="Mark as preferred"
                    >
                      <Star size={14} fill={resume.preferred ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn h-7 w-7"
                      onClick={() => setForm({ resume })}
                      aria-label={`Edit ${resume.name}`}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn h-7 w-7 hover:text-rose-600 dark:hover:text-rose-400"
                      onClick={() => setPendingDelete(resume)}
                      aria-label={`Delete ${resume.name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {resume.skillsFocus && (
                  <p className="mt-2 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {resume.skillsFocus}
                  </p>
                )}
                {resume.fileName && (
                  <p className="mt-1 truncate text-[11px] text-slate-400">File: {resume.fileName}</p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 text-[11px] dark:border-slate-800">
                  <span className="badge bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {count} application{count === 1 ? '' : 's'}
                  </span>
                  <span className="text-slate-400">Updated {formatDate(resume.updatedAt.slice(0, 10))}</span>
                  <button
                    type="button"
                    className="ml-auto text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    onClick={() => navigate(`/applications?resume=${resume.id}`)}
                  >
                    View applications
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {form && <ResumeForm existing={form.resume} onClose={() => setForm(null)} />}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete resume?"
        message={
          pendingDelete
            ? `Remove ${pendingDelete.name} from your library? Applications keep the resume name for history, but the link is cleared.`
            : ''
        }
        onConfirm={() => {
          if (!pendingDelete) return
          void deleteResume(pendingDelete)
          showToast('Resume deleted.')
        }}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
