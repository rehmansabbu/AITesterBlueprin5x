import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarDays,
  BellRing,
  Building2,
  ChartColumn,
  FileText,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Download,
  Sun,
  Moon,
  Monitor,
  Briefcase,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { buildBackup, downloadJson } from '../../services/exportImport'
import { todayISO } from '../../utils/date'
import { cn } from '../../utils/format'

interface SidebarProps {
  collapsed: boolean
  mobileOpen: boolean
  onToggleCollapsed: () => void
  onCloseMobile: () => void
}

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/interviews', label: 'Interviews', icon: CalendarDays },
  { to: '/follow-ups', label: 'Follow-ups', icon: BellRing },
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/analytics', label: 'Analytics', icon: ChartColumn },
  { to: '/resumes', label: 'Resume Library', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onCloseMobile,
}: SidebarProps) {
  const { jobs, interviews, followups, companies, resumes, activities, settings, setTheme } = useData()
  const { showToast } = useToast()

  const dueFollowUps = followups.filter(
    (followup) => followup.status === 'pending' && followup.date <= todayISO(),
  ).length

  const badges: Record<string, number> = {
    '/follow-ups': dueFollowUps,
  }

  const ThemeIcon = settings.theme === 'light' ? Sun : settings.theme === 'dark' ? Moon : Monitor
  const themeLabel =
    settings.theme === 'light' ? 'Light mode' : settings.theme === 'dark' ? 'Dark mode' : 'System theme'

  function cycleTheme() {
    const next = settings.theme === 'light' ? 'dark' : settings.theme === 'dark' ? 'system' : 'light'
    void setTheme(next)
  }

  function backup() {
    downloadJson(
      buildBackup({ jobs, interviews, followups, companies, resumes, activities, settings }),
    )
    showToast('Backup downloaded.')
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:z-auto lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          collapsed && 'lg:w-[68px]',
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-4 dark:border-slate-800">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
            <Briefcase size={16} />
          </span>
          <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
            <p className="truncate text-sm font-bold tracking-tight">CareerFlow</p>
            <p className="truncate text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Job Search Command Center
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="icon-btn ml-auto hidden lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {NAV_ITEMS.map((item) => {
            const count = badges[item.to] ?? 0
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
                    collapsed && 'lg:justify-center lg:px-2',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200',
                  )
                }
              >
                <item.icon size={18} className="shrink-0" />
                <span className={cn('truncate', collapsed && 'lg:hidden')}>{item.label}</span>
                {count > 0 && (
                  <span
                    className={cn(
                      'ml-auto rounded-full bg-rose-100 px-1.5 text-[10px] font-semibold text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
                      collapsed && 'lg:hidden',
                    )}
                  >
                    {count}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-100 p-2 dark:border-slate-800">
          <div
            className={cn(
              'flex items-center gap-2 rounded-lg px-2 py-1.5',
              collapsed && 'lg:justify-center',
            )}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              MS
            </span>
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                My Job Search
              </p>
              <p className="truncate text-[10px] text-slate-400">Local workspace</p>
            </div>
          </div>
          <button
            type="button"
            onClick={cycleTheme}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
              collapsed && 'lg:justify-center lg:px-2',
            )}
            title={`Theme: ${settings.theme}`}
          >
            <ThemeIcon size={15} className="shrink-0" />
            <span className={cn('truncate', collapsed && 'lg:hidden')}>{themeLabel}</span>
            <span className={cn('ml-auto text-[10px] uppercase tracking-wide text-slate-400', collapsed && 'lg:hidden')}>
              {settings.theme}
            </span>
          </button>
          <button
            type="button"
            onClick={backup}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
              collapsed && 'lg:justify-center lg:px-2',
            )}
            title="Download a JSON backup"
          >
            <Download size={15} className="shrink-0" />
            <span className={cn('truncate', collapsed && 'lg:hidden')}>Backup data</span>
          </button>
        </div>
      </aside>
    </>
  )
}
