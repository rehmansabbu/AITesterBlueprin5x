import type { Interview, Job, Status } from '../types'
import { STATUSES } from './constants'
import { parseDateOnly } from './date'

export function applicationDate(job: Job): Date | null {
  return parseDateOnly(job.dateApplied) ?? parseDateOnly(job.createdAt)
}

export function activitySeries(
  jobs: Job[],
  mode: 'weekly' | 'monthly',
): { label: string; count: number }[] {
  const now = new Date()
  const buckets: { start: Date; end: Date; label: string }[] = []

  if (mode === 'weekly') {
    const thisWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    thisWeek.setDate(thisWeek.getDate() - ((thisWeek.getDay() + 6) % 7))
    for (let index = 7; index >= 0; index -= 1) {
      const start = new Date(thisWeek)
      start.setDate(thisWeek.getDate() - index * 7)
      const end = new Date(start)
      end.setDate(start.getDate() + 7)
      buckets.push({
        start,
        end,
        label: start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      })
    }
  } else {
    for (let index = 5; index >= 0; index -= 1) {
      const start = new Date(now.getFullYear(), now.getMonth() - index, 1)
      const end = new Date(now.getFullYear(), now.getMonth() - index + 1, 1)
      buckets.push({
        start,
        end,
        label: start.toLocaleDateString(undefined, { month: 'short' }),
      })
    }
  }

  return buckets.map((bucket) => ({
    label: bucket.label,
    count: jobs.filter((job) => {
      const date = applicationDate(job)
      return !!date && date >= bucket.start && date < bucket.end
    }).length,
  }))
}

export function funnelData(jobs: Job[]): { name: string; value: number; color: string }[] {
  return STATUSES.map((status) => ({
    name: status.label,
    value: jobs.filter((job) => job.status === status.value).length,
    color: status.hex,
  }))
}

export function statusCounts(jobs: Job[]): Record<Status, number> {
  return Object.fromEntries(
    STATUSES.map((status) => [
      status.value,
      jobs.filter((job) => job.status === status.value).length,
    ]),
  ) as Record<Status, number>
}

export function countBy(
  jobs: Job[],
  selector: (job: Job) => string | undefined,
  fallback = 'Not specified',
): { name: string; value: number }[] {
  const counts = new Map<string, number>()
  for (const job of jobs) {
    const key = selector(job)?.trim() || fallback
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function conversionStats(jobs: Job[], interviews: Interview[]) {
  const applied = jobs.filter(
    (job) => job.dateApplied || job.status !== 'wishlist',
  ).length
  const interviewedJobs = new Set(interviews.map((interview) => interview.jobId)).size
  const offers = jobs.filter((job) => job.status === 'offer').length
  const rejected = jobs.filter((job) => job.status === 'rejected').length
  const responded = jobs.filter(
    (job) => job.status === 'interview' || job.status === 'offer' || job.status === 'rejected',
  ).length
  const percent = (value: number) =>
    applied === 0 ? 0 : Math.round((value / applied) * 100)

  return {
    applied,
    interviewedJobs,
    offers,
    rejected,
    responseRate: percent(responded),
    interviewRate: percent(interviewedJobs),
    offerRate: percent(offers),
  }
}
