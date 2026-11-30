import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, Menu, Plus, Search } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { buildBackup, downloadJson } from '../../services/exportImport'
import { cn, companyColor, initials } from '../../utils/format'
import NotificationsMenu from './NotificationsMenu'

interface TopbarProps {
  onMenu: () => void
  onQuickAdd: () => void
}

export default function Topbar({ onMenu, onQuickAdd }: TopbarProps) {
  const {
    jobs,
    interviews,
    followups,
    companies,
    resumes,
    activities,
    settings,
  } = useData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [term, setTerm] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const query = term.trim().toLowerCase()
  const matches = query
    ? jobs
        .filter((job) =>
          [job.companyName, job.jobTitle, job.location, job.recruiterName]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(query),
        )
        .slice(0, 5)
    : []

  function openJob(jobId: string) {
    setTerm('')
    setOpen(false)
    navigate(`/applications?job=${jobId}`)
  }

  function submitSearch() {
    if (!term.trim()) return
    setOpen(false)
    navigate(`/applications?q=${encodeURIComponent(term.trim())}`)
  }

  function backup() {
    downloadJson(
      buildBackup({ jobs, interviews, followups, companies, resumes, activities, settings }),
    )
    showToast('Backup downloaded.')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-slate-200 bg-white/90 px-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-4">
      <button type="button" className="icon-btn lg:hidden" onClick={onMenu} aria-label="Open navigation">
        <Menu size={18} />
      </button>

      <div className="relative min-w-0 flex-1 sm:max-w-md" ref={containerRef}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            submitSearch()
          }}
        >
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={term}
            onChange={(event) => {
              setTerm(event.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            placeholder="Search jobs, companies, people..."
            className="input py-1.5 pl-9 pr-3"
            aria-label="Global search"
          />
        </form>
        {open && query && (
          <div className="card absolute left-0 right-0 z-50 mt-1.5 animate-fade-in overflow-hidden">
            {matches.length === 0 ? (
              <p className="px-3 py-4 text-xs text-slate-400">No matches for “{term.trim()}”.</p>
            ) : (
              matches.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => openJob(job.id)}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[10px] font-semibold',
                      companyColor(job.companyName),
                    )}
                  >
                    {initials(job.companyName)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {job.jobTitle}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {job.companyName}
                      {job.location ? ` · ${job.location}` : ''}
                    </span>
                  </span>
                </button>
              ))
            )}
            <button
              type="button"
              onClick={submitSearch}
              className="block w-full border-t border-slate-100 px-3 py-2 text-left text-[11px] font-medium text-indigo-600 hover:bg-slate-50 dark:border-slate-800 dark:text-indigo-400 dark:hover:bg-slate-800"
            >
              See all results in Applications
            </button>
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          className="btn-primary hidden sm:inline-flex"
          onClick={onQuickAdd}
        >
          <Plus size={15} />
          Quick add
        </button>
        <button
          type="button"
          className="icon-btn sm:hidden"
          onClick={onQuickAdd}
          aria-label="Quick add job"
        >
          <Plus size={18} />
        </button>
        <button type="button" className="icon-btn" onClick={backup} aria-label="Export backup" title="Export backup">
          <Download size={18} />
        </button>
        <NotificationsMenu />
      </div>
    </header>
  )
}
