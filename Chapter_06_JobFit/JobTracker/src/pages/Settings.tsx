import { useRef, useState } from 'react'
import {
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  Loader2,
  Monitor,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react'
import type { ImportPreview, ThemePreference } from '../types'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import {
  BACKUP_SCHEMA_VERSION,
  buildBackup,
  downloadCsv,
  downloadJson,
  parseBackupFile,
} from '../services/exportImport'
import { formatDateTime } from '../utils/date'
import { cn } from '../utils/format'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export default function Settings() {
  const {
    jobs,
    interviews,
    followups,
    companies,
    resumes,
    activities,
    settings,
    setTheme,
    importBackup,
    loadDemoData,
    removeDemoData,
    clearAllData,
  } = useData()
  const { showToast } = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<ImportPreview | null>(null)
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge')
  const [importing, setImporting] = useState(false)
  const [confirmReplace, setConfirmReplace] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const demoCount = jobs.filter((job) => job.demo).length
  const stats = [
    { label: 'Jobs', value: jobs.length },
    { label: 'Interviews', value: interviews.length },
    { label: 'Follow-ups', value: followups.length },
    { label: 'Companies', value: companies.length },
    { label: 'Resumes', value: resumes.length },
    { label: 'Activity entries', value: activities.length },
  ]

  function exportJson() {
    downloadJson(
      buildBackup({ jobs, interviews, followups, companies, resumes, activities, settings }),
    )
    showToast('JSON backup downloaded.')
  }

  function exportCsv() {
    if (jobs.length === 0) {
      showToast('There are no jobs to export yet.', 'info')
      return
    }
    downloadCsv(jobs)
    showToast('CSV exported.')
  }

  async function onFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const parsed = await parseBackupFile(file)
      setPreview(parsed)
      setImportMode('merge')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not read that backup.', 'error')
    }
  }

  async function runImport(mode: 'merge' | 'replace') {
    if (!preview || importing) return
    setImporting(true)
    try {
      await importBackup(preview, mode)
      showToast(`Imported ${preview.counts.jobs} jobs (${mode === 'merge' ? 'merged' : 'replaced'}).`)
      setPreview(null)
      setConfirmReplace(false)
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Import failed.', 'error')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-3 sm:p-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Appearance, local data, and backups for this workspace.
        </p>
      </div>

      <section className="card p-4">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <p className="text-[11px] text-slate-400">Theme preference is saved in this browser.</p>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:max-w-sm">
          {THEME_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => void setTheme(option.value)}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-medium transition',
                settings.theme === option.value
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800',
              )}
              aria-pressed={settings.theme === option.value}
            >
              <option.icon size={16} />
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Backup &amp; restore</h2>
            <p className="text-[11px] text-slate-400">
              Structured JSON backup (schema v{BACKUP_SCHEMA_VERSION}) with a timestamp, or CSV of
              applications for spreadsheets.
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={exportJson}>
            <FileJson size={15} /> Export JSON
          </button>
          <button type="button" className="btn-secondary" onClick={exportCsv}>
            <FileSpreadsheet size={15} /> Export CSV
          </button>
          <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
            <Upload size={15} /> Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(event) => void onFileSelected(event)}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800"
            >
              <p className="text-[10px] uppercase tracking-wide text-slate-400">{stat.label}</p>
              <p className="text-sm font-semibold">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-4">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <Sparkles size={15} className="text-indigo-500" /> Demo data
        </h2>
        <p className="text-[11px] text-slate-400">
          {demoCount > 0
            ? `${demoCount} demo jobs are loaded. Remove them without touching your own records.`
            : 'Load sample jobs, interviews, and follow-ups to explore CareerFlow. Demo records are clearly removable.'}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={() => void loadDemoData().then(() => showToast('Demo data loaded.'))}>
            <Sparkles size={15} /> Load demo data
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={demoCount === 0}
            onClick={() => void removeDemoData().then(() => showToast('Demo data removed.'))}
          >
            <Trash2 size={15} /> Remove demo data
          </button>
        </div>
      </section>

      <section className="card p-4">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <Database size={15} className="text-slate-400" /> Storage &amp; privacy
        </h2>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          CareerFlow has no backend and makes no external API calls. Jobs, interviews, follow-ups,
          companies, resumes, notes, and activity history are stored in IndexedDB in this browser.
          Data survives refreshes and browser restarts, but clearing browser storage removes it —
          export a JSON backup regularly.
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
          <ShieldCheck size={13} /> 100% local workspace
        </p>
      </section>

      <section className="card border-rose-200 p-4 dark:border-rose-500/30">
        <h2 className="text-sm font-semibold text-rose-600 dark:text-rose-400">Danger zone</h2>
        <p className="text-[11px] text-slate-400">
          Permanently delete every job, interview, follow-up, company, resume, and activity record
          from this browser. This cannot be undone.
        </p>
        <button
          type="button"
          className="btn-danger mt-3"
          onClick={() => setConfirmClear(true)}
          disabled={jobs.length + interviews.length + followups.length + companies.length + resumes.length === 0}
        >
          <Trash2 size={15} /> Delete all data
        </button>
      </section>

      {preview && (
        <Modal
          open
          onClose={() => setPreview(null)}
          title="Import backup"
          description={`Exported ${formatDateTime(preview.exportedAt)} · schema v${preview.schemaVersion}`}
          footer={
            <>
              <button type="button" className="btn-secondary" onClick={() => setPreview(null)} disabled={importing}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={importing}
                onClick={() => {
                  if (importMode === 'replace') setConfirmReplace(true)
                  else void runImport('merge')
                }}
              >
                {importing && <Loader2 size={15} className="animate-spin" />}
                {importMode === 'replace' ? 'Replace data' : 'Merge into workspace'}
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {[
                { label: 'Jobs', value: preview.counts.jobs },
                { label: 'Interviews', value: preview.counts.interviews },
                { label: 'Follow-ups', value: preview.counts.followups },
                { label: 'Companies', value: preview.counts.companies },
                { label: 'Resumes', value: preview.counts.resumes },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-slate-200 px-2.5 py-2 text-center dark:border-slate-800"
                >
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">{item.label}</p>
                  <p className="text-sm font-semibold">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {[
                {
                  value: 'merge' as const,
                  title: 'Merge with existing data',
                  body: 'Keep everything currently in your workspace. Records with the same id are updated.',
                },
                {
                  value: 'replace' as const,
                  title: 'Replace existing data',
                  body: 'Delete all current records first, then restore this backup. Requires confirmation.',
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    'flex cursor-pointer gap-2.5 rounded-lg border p-3 transition',
                    importMode === option.value
                      ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/10'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50',
                  )}
                >
                  <input
                    type="radio"
                    name="import-mode"
                    value={option.value}
                    checked={importMode === option.value}
                    onChange={() => setImportMode(option.value)}
                    className="mt-0.5 h-4 w-4 text-indigo-600"
                  />
                  <span>
                    <span className="block text-xs font-semibold">{option.title}</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      {option.body}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        open={confirmReplace}
        title="Replace all data?"
        message="This will permanently delete your current jobs, interviews, follow-ups, companies, resumes, and activity history, then restore the selected backup."
        confirmLabel="Replace everything"
        onConfirm={() => void runImport('replace')}
        onClose={() => setConfirmReplace(false)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Delete all data?"
        message="Every job, interview, follow-up, company, resume, and activity record will be permanently removed from this browser."
        confirmLabel="Delete everything"
        onConfirm={() => {
          void clearAllData().then(() => showToast('All data deleted.'))
        }}
        onClose={() => setConfirmClear(false)}
      />

      <div className="flex items-center justify-center gap-1.5 pb-4 text-[11px] text-slate-400">
        <Download size={12} /> CareerFlow · local-first job search workspace
      </div>
    </div>
  )
}
