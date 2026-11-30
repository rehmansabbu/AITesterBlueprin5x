import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import type { Company } from '../types'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { cn, initials } from '../utils/format'
import Modal from '../components/ui/Modal'
import { Field, Input, TextArea } from '../components/ui/fields'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'

function CompanyForm({ existing, onClose }: { existing?: Company; onClose: () => void }) {
  const { saveCompany } = useData()
  const { showToast } = useToast()
  const [form, setForm] = useState({
    name: existing?.name ?? '',
    website: existing?.website ?? '',
    industry: existing?.industry ?? '',
    location: existing?.location ?? '',
    links: existing?.links ?? '',
    notes: existing?.notes ?? '',
    research: existing?.research ?? '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit() {
    if (saving) return
    if (!form.name.trim()) {
      setError('Company name is required.')
      return
    }
    setSaving(true)
    try {
      await saveCompany(
        {
          name: form.name.trim(),
          website: form.website.trim() || undefined,
          industry: form.industry.trim() || undefined,
          location: form.location.trim() || undefined,
          links: form.links.trim() || undefined,
          notes: form.notes.trim() || undefined,
          research: form.research.trim() || undefined,
        },
        existing,
      )
      showToast(existing ? 'Company updated.' : 'Company added.')
      onClose()
    } catch (saveError) {
      showToast(saveError instanceof Error ? saveError.message : 'Could not save the company.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={existing ? 'Edit company' : 'Add company'}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={() => void submit()} disabled={saving}>
            {existing ? 'Save changes' : 'Add company'}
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
          <Field label="Company name" htmlFor="company-name" required error={error}>
            <Input
              id="company-name"
              autoFocus
              value={form.name}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, name: event.target.value }))
                setError('')
              }}
              placeholder="Acme Cloud"
            />
          </Field>
          <Field label="Website" htmlFor="company-website">
            <Input
              id="company-website"
              type="url"
              value={form.website}
              onChange={(event) => setForm((prev) => ({ ...prev, website: event.target.value }))}
              placeholder="https://acme.example.com"
            />
          </Field>
          <Field label="Industry" htmlFor="company-industry">
            <Input
              id="company-industry"
              value={form.industry}
              onChange={(event) => setForm((prev) => ({ ...prev, industry: event.target.value }))}
              placeholder="Cloud infrastructure"
            />
          </Field>
          <Field label="Location" htmlFor="company-location">
            <Input
              id="company-location"
              value={form.location}
              onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
              placeholder="Bengaluru, India"
            />
          </Field>
        </div>
        <Field label="Links" htmlFor="company-links" hint="Glassdoor, LinkedIn, careers page — one per line.">
          <TextArea
            id="company-links"
            rows={2}
            value={form.links}
            onChange={(event) => setForm((prev) => ({ ...prev, links: event.target.value }))}
          />
        </Field>
        <Field label="Notes" htmlFor="company-notes">
          <TextArea
            id="company-notes"
            rows={2}
            value={form.notes}
            onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            placeholder="Referrals, contacts, interview impressions..."
          />
        </Field>
        <Field label="Research" htmlFor="company-research">
          <TextArea
            id="company-research"
            rows={3}
            value={form.research}
            onChange={(event) => setForm((prev) => ({ ...prev, research: event.target.value }))}
            placeholder="What you learned about the company, products, and team."
          />
        </Field>
      </form>
    </Modal>
  )
}

export default function Companies() {
  const { companies, jobs, deleteCompany } = useData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState<{ company?: Company } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Company | null>(null)

  const jobCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const job of jobs) {
      const key = job.companyName.toLowerCase()
      map.set(key, (map.get(key) ?? 0) + 1)
    }
    return map
  }, [jobs])

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-3 sm:p-4">
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Companies</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {companies.length} companies in your CRM · {jobs.length} applications linked
          </p>
        </div>
        <button type="button" className="btn-primary ml-auto" onClick={() => setForm({})}>
          <Plus size={15} /> Add company
        </button>
      </div>

      {companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies yet"
          description="Companies are added automatically when you save a job, or you can add one manually."
          action={
            <button type="button" className="btn-primary" onClick={() => setForm({})}>
              <Plus size={15} /> Add your first company
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => {
            const count = jobCounts.get(company.name.toLowerCase()) ?? 0
            return (
              <article key={company.id} className="card flex flex-col p-4">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {initials(company.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-semibold">{company.name}</h2>
                    <p className="truncate text-[11px] text-slate-400">
                      {[company.industry, company.location].filter(Boolean).join(' · ') ||
                        'No details yet'}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      className="icon-btn h-7 w-7"
                      onClick={() => setForm({ company })}
                      aria-label={`Edit ${company.name}`}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn h-7 w-7 hover:text-rose-600 dark:hover:text-rose-400"
                      onClick={() => setPendingDelete(company)}
                      aria-label={`Delete ${company.name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {(company.notes || company.research) && (
                  <p className="mt-2 line-clamp-3 text-[11px] text-slate-500 dark:text-slate-400">
                    {company.notes || company.research}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 text-[11px] dark:border-slate-800">
                  <span
                    className={cn(
                      'badge',
                      count > 0
                        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
                    )}
                  >
                    {count} application{count === 1 ? '' : 's'}
                  </span>
                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      <ExternalLink size={11} /> Website
                    </a>
                  )}
                  <button
                    type="button"
                    className="ml-auto text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    onClick={() => navigate(`/applications?q=${encodeURIComponent(company.name)}`)}
                  >
                    View jobs
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {form && <CompanyForm existing={form.company} onClose={() => setForm(null)} />}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete company?"
        message={
          pendingDelete
            ? `Remove ${pendingDelete.name} from your company CRM? Jobs linked to this company are not deleted.`
            : ''
        }
        onConfirm={() => {
          if (!pendingDelete) return
          void deleteCompany(pendingDelete)
          showToast('Company deleted.')
        }}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
