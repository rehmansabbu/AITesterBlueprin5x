import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartColumn, Plus } from 'lucide-react'
import { useData } from '../context/DataContext'
import { STATUSES } from '../utils/constants'
import {
  activitySeries,
  conversionStats,
  countBy,
  funnelData,
  statusCounts,
} from '../utils/analytics'
import { cn } from '../utils/format'
import EmptyState from '../components/ui/EmptyState'

const tooltipStyle = {
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  fontSize: 12,
} as const

export default function Analytics() {
  const { jobs, interviews, followups } = useData()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'weekly' | 'monthly'>('monthly')

  const conversion = conversionStats(jobs, interviews)
  const counts = statusCounts(jobs)
  const series = activitySeries(jobs, mode)
  const funnel = funnelData(jobs)
  const maxFunnel = Math.max(1, ...funnel.map((item) => item.value))
  const sources = countBy(jobs, (job) => job.jobSource).slice(0, 6)
  const roles = countBy(jobs, (job) => job.jobTitle).slice(0, 6)
  const thisMonth = jobs.filter(
    (job) => (job.dateApplied ?? job.createdAt).slice(0, 7) === new Date().toISOString().slice(0, 7),
  ).length
  const followUpsCompleted = followups.filter((followup) => followup.status === 'completed').length
  const outcome = STATUSES.map((status) => ({
    name: status.label,
    value: counts[status.value],
    color: status.hex,
  })).filter((item) => item.value > 0)
  const totalOutcome = outcome.reduce((sum, item) => sum + item.value, 0)

  if (jobs.length === 0) {
    return (
      <div className="mx-auto max-w-3xl p-4 sm:p-6">
        <h1 className="text-xl font-bold tracking-tight">Analytics</h1>
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Insights are calculated from your real application data.
        </p>
        <EmptyState
          icon={ChartColumn}
          title="No data to analyze yet"
          description="Add a few applications and your funnel, conversion rates, and trends will appear here."
          action={
            <button type="button" className="btn-primary" onClick={() => navigate('/applications')}>
              <Plus size={15} /> Add an application
            </button>
          }
        />
      </div>
    )
  }

  const kpis = [
    { label: 'Total applications', value: conversion.applied },
    { label: 'Applications this month', value: thisMonth },
    { label: 'Interviews', value: interviews.length },
    { label: 'Offers', value: conversion.offers },
    { label: 'Rejections', value: conversion.rejected },
    { label: 'Follow-ups completed', value: followUpsCompleted },
    { label: 'Response rate', value: `${conversion.responseRate}%` },
    { label: 'Interview conversion', value: `${conversion.interviewRate}%` },
    { label: 'Offer conversion', value: `${conversion.offerRate}%` },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-3 sm:p-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Analytics</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Calculated from your real data. Response rate = applications that reached interview,
          offer, or rejection ÷ applications submitted. Conversion rates use the same denominator.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-9">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="card p-3">
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              {kpi.label}
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-3">
        <section className="card p-4 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Applications over time</h2>
              <p className="text-[11px] text-slate-400">Based on date applied</p>
            </div>
            <div className="flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700">
              {(['weekly', 'monthly'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setMode(option)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition',
                    mode === option
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
                  )}
                  aria-pressed={mode === option}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                <Bar dataKey="count" name="Applications" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-4">
          <h2 className="text-sm font-semibold">Application status funnel</h2>
          <p className="text-[11px] text-slate-400">Jobs in each stage</p>
          <ul className="mt-3 space-y-3">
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
                    className="h-full rounded-full"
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
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        <section className="card p-4">
          <h2 className="text-sm font-semibold">Applications by job source</h2>
          <p className="text-[11px] text-slate-400">Where your opportunities come from</p>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sources} layout="vertical" margin={{ top: 0, right: 12, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                <Bar dataKey="value" name="Applications" fill="#818cf8" radius={[0, 4, 4, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-4">
          <h2 className="text-sm font-semibold">Applications by role</h2>
          <p className="text-[11px] text-slate-400">Your most common target roles</p>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roles} layout="vertical" margin={{ top: 0, right: 12, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(139,92,246,0.06)' }} />
                <Bar dataKey="value" name="Applications" fill="#a78bfa" radius={[0, 4, 4, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        <section className="card p-4">
          <h2 className="text-sm font-semibold">Outcome distribution</h2>
          <p className="text-[11px] text-slate-400">All tracked applications by current status</p>
          {totalOutcome === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">No applications to display.</p>
          ) : (
            <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
              <div className="h-52 w-full sm:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={outcome}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={2}
                    >
                      {outcome.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="w-full space-y-1.5 sm:w-1/2">
                {outcome.map((entry) => (
                  <li key={entry.name} className="flex items-center gap-2 text-xs">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className="flex-1 text-slate-600 dark:text-slate-300">{entry.name}</span>
                    <span className="font-semibold">{entry.value}</span>
                    <span className="w-10 text-right text-slate-400">
                      {Math.round((entry.value / totalOutcome) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="card p-4">
          <h2 className="text-sm font-semibold">Interview conversion</h2>
          <p className="text-[11px] text-slate-400">
            Jobs that reached at least one interview compared with applications submitted
          </p>
          <div className="mt-4 space-y-4">
            {[
              { label: 'Applications submitted', value: conversion.applied, percent: 100, color: '#3b82f6' },
              {
                label: 'Reached an interview',
                value: conversion.interviewedJobs,
                percent: conversion.interviewRate,
                color: '#8b5cf6',
              },
              { label: 'Received an offer', value: conversion.offers, percent: conversion.offerRate, color: '#10b981' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    {row.value} · {row.percent}%
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${row.percent}%`, backgroundColor: row.color }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-slate-950/50 dark:text-slate-400">
            {conversion.applied === 0
              ? 'Add a date applied to your jobs to calculate conversion metrics.'
              : `Out of ${conversion.applied} applications submitted, ${conversion.interviewedJobs} reached an interview (${conversion.interviewRate}%) and ${conversion.offers} resulted in an offer (${conversion.offerRate}%).`}
          </p>
        </section>
      </div>
    </div>
  )
}
