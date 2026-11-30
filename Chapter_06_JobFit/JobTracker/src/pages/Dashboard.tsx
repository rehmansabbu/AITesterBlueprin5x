import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  BellRing,
  BriefcaseBusiness,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Plus,
  Send,
  Sparkles,
  Trophy,
  Upload,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { statusLabel, labelFor, INTERVIEW_TYPES } from '../utils/constants'
import { activitySeries, conversionStats, funnelData } from '../utils/analytics'
import {
  addDaysISO,
  formatDateTime,
  formatRelativeTime,
  relativeDueDate,
  todayISO,
} from '../utils/date'
import { cn } from '../utils/format'
import { StatusBadge } from '../components/ui/Badges'
import { CompanyAvatar } from '../components/jobs/JobCard'
import JobForm from '../components/jobs/JobForm'

export default function Dashboard() {
  const { jobs, interviews, followups, activities, completeFollowUp } = useData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly'>('weekly')
  const [adding, setAdding] = useState(false)

  const today = todayISO()
  const horizon = addDaysISO(today, 14)

  const appliedCount = jobs.filter(
    (job) => job.dateApplied || job.status !== 'wishlist',
  ).length
  const appliedThisMonth = jobs.filter(
    (job) => job.dateApplied?.slice(0, 7) === today.slice(0, 7),
  ).length
  const upcomingInterviews = interviews.filter(
    (interview) => interview.status === 'scheduled' && interview.dateTime >= today,
  ).length
  const dueFollowUps = followups.filter(
    (followup) => followup.status === 'pending' && followup.date <= today,
  )
  const overdueFollowUps = dueFollowUps.filter((followup) => followup.date < today).length
  const offers = jobs.filter((job) => job.status === 'offer').length
  const conversion = conversionStats(jobs, interviews)
  const funnel = funnelData(jobs)
  const maxFunnel = Math.max(1, ...funnel.map((item) => item.value))
  const series = useMemo(() => activitySeries(jobs, chartMode), [jobs, chartMode])

  const upcomingActions = useMemo(() => {
    const items: {
      id: string
      kind: 'follow_up' | 'interview'
      title: string
      subtitle: string
      date: string
      jobId: string
      followUpId?: string
    }[] = []

    for (const followup of followups) {
      if (followup.status !== 'pending' || followup.date > horizon) continue
      items.push({
        id: `followup-${followup.id}`,
        kind: 'follow_up',
        title: `Follow up with ${followup.company}`,
        subtitle: followup.role,
        date: followup.date,
        jobId: followup.jobId,
        followUpId: followup.id,
      })
    }
    for (const interview of interviews) {
      if (interview.status !== 'scheduled' || interview.dateTime.slice(0, 10) > horizon) continue
      const job = jobs.find((item) => item.id === interview.jobId)
      items.push({
        id: `interview-${interview.id}`,
        kind: 'interview',
        title: `${interview.round} · ${job?.companyName ?? 'Interview'}`,
        subtitle: labelFor(INTERVIEW_TYPES, interview.type),
        date: interview.dateTime.slice(0, 10),
        jobId: interview.jobId,
      })
    }
    return items.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6)
  }, [followups, interviews, jobs, horizon])

  const priorityJobs = jobs
    .filter((job) => job.priority === 'high' && job.status !== 'offer' && job.status !== 'rejected')
    .slice(0, 5)

  const metrics = [
    {
      label: 'Total jobs tracked',
      value: jobs.length,
      hint: `${jobs.filter((job) => job.createdAt.slice(0, 7) === today.slice(0, 7)).length} added this month`,
      icon: BriefcaseBusiness,
      onClick: () => navigate('/applications'),
    },
    {
      label: 'Applications submitted',
      value: appliedCount,
      hint: `${appliedThisMonth} this month`,
      icon: Send,
      onClick: () => navigate('/applications?status=applied'),
    },
    {
      label: 'Interviews',
      value: interviews.length,
      hint: `${upcomingInterviews} upcoming`,
      icon: CalendarDays,
      onClick: () => navigate('/interviews'),
    },
    {
      label: 'Follow-ups due',
      value: dueFollowUps.length,
      hint: overdueFollowUps > 0 ? `${overdueFollowUps} overdue` : 'Nothing overdue',
      icon: BellRing,
      onClick: () => navigate('/follow-ups'),
    },
    {
      label: 'Offers received',
      value: offers,
      hint: `${conversion.offerRate}% offer rate`,
      icon: Trophy,
      onClick: () => navigate('/applications?status=offer'),
    },
  ]

  if (jobs.length === 0) {
    return (
      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        <div className="card relative overflow-hidden p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-indigo-500/10 blur-2xl" />
          <span className="badge bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Sparkles size={12} /> Welcome to CareerFlow
          </span>
          <h1 className="mt-3 max-w-lg text-3xl font-bold tracking-tight">
            Your next opportunity starts here.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            CareerFlow keeps your job search organized: save roles, track applications through
            every stage, schedule follow-ups, and see what needs attention next. Everything stays
            in your browser.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Save a job you are interested in',
                body: 'Add the company, role, and link to keep it on your wishlist.',
              },
              {
                step: '2',
                title: 'Track your application and interviews',
                body: 'Move cards across the Kanban board and log interview rounds.',
              },
              {
                step: '3',
                title: 'Stay on top of follow-ups',
                body: 'Get reminders for follow-ups and upcoming interviews.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  {item.step}
                </span>
                <p className="mt-2 text-sm font-semibold">{item.title}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
              <Plus size={15} /> Add your first job
            </button>
            <button type="button" className="btn-secondary" onClick={() => navigate('/settings')}>
              <Upload size={15} /> Import existing jobs
            </button>
          </div>
        </div>
        {adding && <JobForm onClose={() => setAdding(false)} />}
      </div>
    )
  }

  return (
    <div className="space-y-4 p-3 sm:p-4">
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your job search at a glance · {jobs.length} opportunities tracked
          </p>
        </div>
        <button type="button" className="btn-primary ml-auto" onClick={() => setAdding(true)}>
          <Plus size={15} /> Add job
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {metrics.map((metric) => (
          <button
            key={metric.label}
            type="button"
            onClick={metric.onClick}
            className="card group p-3.5 text-left transition hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-500/40"
          >
            <div className="flex items-start justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                {metric.label}
              </span>
              <metric.icon size={16} className="text-slate-300 transition group-hover:text-indigo-500 dark:text-slate-600" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight">{metric.value}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">{metric.hint}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-3">
        <section className="card p-4 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Job search activity</h2>
              <p className="text-[11px] text-slate-400">Applications by {chartMode === 'weekly' ? 'week' : 'month'}</p>
            </div>
            <div className="flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700">
              {(['weekly', 'monthly'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setChartMode(mode)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition',
                    chartMode === mode
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
                  )}
                  aria-pressed={chartMode === mode}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="activity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-800" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                  labelStyle={{ fontWeight: 600 }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Applications"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#activity)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Upcoming actions</h2>
            <span className="text-[11px] text-slate-400">Next 14 days</span>
          </div>
          <ul className="mt-3 space-y-2">
            {upcomingActions.length === 0 && (
              <p className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-400 dark:border-slate-800">
                No follow-ups or interviews coming up.
              </p>
            )}
            {upcomingActions.map((action) => (
              <li key={action.id} className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                    action.kind === 'interview'
                      ? 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300'
                      : 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
                  )}
                >
                  {action.kind === 'interview' ? <CalendarDays size={13} /> : <BellRing size={13} />}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/applications?job=${action.jobId}`)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                    {action.title}
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    {action.kind === 'interview'
                      ? `${action.subtitle} · ${formatDateTime(action.date)}`
                      : `${action.subtitle} · ${relativeDueDate(action.date)}`}
                  </p>
                </button>
                {action.kind === 'follow_up' ? (
                  <button
                    type="button"
                    className="icon-btn h-7 w-7 text-emerald-500"
                    aria-label="Mark follow-up complete"
                    title="Mark follow-up complete"
                    onClick={() => {
                      const target = followups.find((item) => item.id === action.followUpId)
                      if (!target) return
                      void completeFollowUp(target)
                      showToast('Follow-up completed.')
                    }}
                  >
                    <CheckCircle2 size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="icon-btn h-7 w-7"
                    aria-label="Open interview"
                    onClick={() => navigate('/interviews')}
                  >
                    <ArrowRight size={14} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-3 xl:grid-cols-3">
        <section className="card p-4">
          <h2 className="text-sm font-semibold">Application funnel</h2>
          <p className="text-[11px] text-slate-400">Jobs in each stage</p>
          <ul className="mt-3 space-y-2.5">
            {funnel.map((stage) => (
              <li key={stage.name}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: stage.color }} />
                    {stage.name}
                  </span>
                  <span className="text-slate-400">{stage.value}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(stage.value / maxFunnel) * 100}%`,
                      backgroundColor: stage.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent activity</h2>
            <span className="text-[11px] text-slate-400">Latest {Math.min(6, activities.length)}</span>
          </div>
          <ul className="mt-3 space-y-3">
            {activities.length === 0 && (
              <li className="text-xs text-slate-400">No activity yet.</li>
            )}
            {activities.slice(0, 6).map((activity) => (
              <li key={activity.id} className="relative border-l border-slate-200 pl-3 dark:border-slate-800">
                <span className="absolute -left-[3px] top-1.5 h-1.5 w-1.5 rounded-full bg-indigo-400" />
                <p className="text-xs text-slate-700 dark:text-slate-200">{activity.message}</p>
                <p className="text-[10px] text-slate-400">{formatRelativeTime(activity.at)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Priority applications</h2>
            <button
              type="button"
              className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              onClick={() => navigate('/applications?priority=high')}
            >
              View all
            </button>
          </div>
          {priorityJobs.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-400 dark:border-slate-800">
              No high-priority applications need attention.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {priorityJobs.map((job) => (
                <li key={job.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/applications?job=${job.id}`)}
                    className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <CompanyAvatar name={job.companyName} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {job.jobTitle}
                      </span>
                      <span className="block truncate text-[10px] text-slate-400">
                        {job.companyName} · {statusLabel(job.status)}
                      </span>
                    </span>
                    <ArrowRight size={13} className="text-slate-300" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card flex flex-wrap items-center gap-4 p-4">
        <div>
          <h2 className="text-sm font-semibold">Conversion snapshot</h2>
          <p className="text-[11px] text-slate-400">Calculated from your real application data</p>
        </div>
        <div className="ml-auto flex flex-wrap gap-4 text-xs">
          {[
            { label: 'Response rate', value: `${conversion.responseRate}%` },
            { label: 'Interview rate', value: `${conversion.interviewRate}%` },
            { label: 'Offer rate', value: `${conversion.offerRate}%` },
          ].map((item) => (
            <div key={item.label} className="text-right">
              <p className="text-lg font-bold">{item.value}</p>
              <p className="text-[10px] uppercase tracking-wide text-slate-400">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card flex flex-wrap items-center gap-3 p-4">
        <div className="flex items-center gap-2">
          <CalendarClock size={16} className="text-amber-500" />
          <p className="text-sm font-medium">
            {dueFollowUps.length} follow-up{dueFollowUps.length === 1 ? '' : 's'} need attention
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary ml-auto text-xs"
          onClick={() => navigate('/follow-ups')}
        >
          Open follow-ups <ArrowRight size={13} />
        </button>
      </section>

      <div className="flex flex-wrap items-center gap-2 pb-2 text-[11px] text-slate-400">
        <span>
          {jobs.filter((job) => job.status === 'wishlist').length} on your wishlist
        </span>
        <span>·</span>
        <span>{interviews.filter((interview) => interview.status === 'scheduled').length} scheduled interviews</span>
        <span>·</span>
        <span>
          {jobs.filter((job) => job.status === 'rejected').length} rejected
        </span>
        <span className="ml-auto flex items-center gap-1">
          <StatusBadge status={'offer'} />
          {offers} offer{offers === 1 ? '' : 's'} received
        </span>
      </div>

      {adding && <JobForm onClose={() => setAdding(false)} />}
    </div>
  )
}
