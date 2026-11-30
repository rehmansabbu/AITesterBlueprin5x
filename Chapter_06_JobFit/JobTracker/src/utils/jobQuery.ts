import type { Job } from '../types'
import { todayISO, addDaysISO } from './date'

export type JobSort =
  | 'newest'
  | 'oldest'
  | 'company_asc'
  | 'company_desc'
  | 'role_asc'
  | 'role_desc'
  | 'priority'
  | 'status'
  | 'applied_desc'
  | 'applied_asc'

export interface JobFilters {
  q: string
  status: string
  priority: string
  workMode: string
  employmentType: string
  source: string
  resume: string
  followUp: string
  applied: string
}

export const EMPTY_FILTERS: JobFilters = {
  q: '',
  status: '',
  priority: '',
  workMode: '',
  employmentType: '',
  source: '',
  resume: '',
  followUp: '',
  applied: '',
}

export function hasActiveFilters(filters: JobFilters): boolean {
  return Object.values(filters).some((value) => value.trim() !== '')
}

const STATUS_ORDER = ['wishlist', 'applied', 'follow_up', 'interview', 'offer', 'rejected']
const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 }

export function filterJobs(jobs: Job[], filters: JobFilters): Job[] {
  const query = filters.q.trim().toLowerCase()
  const today = todayISO()
  const weekAhead = addDaysISO(today, 7)

  return jobs.filter((job) => {
    if (filters.status && job.status !== filters.status) return false
    if (filters.priority && job.priority !== filters.priority) return false
    if (filters.workMode && job.workMode !== filters.workMode) return false
    if (filters.employmentType && job.employmentType !== filters.employmentType) return false
    if (filters.source && (job.jobSource ?? '') !== filters.source) return false
    if (filters.resume && job.resumeId !== filters.resume) return false

    if (filters.followUp) {
      const pending = job.followUpStatus === 'pending' && job.followUpDate
      if (filters.followUp === 'none' && pending) return false
      if (filters.followUp === 'overdue' && !(pending && job.followUpDate! < today)) return false
      if (filters.followUp === 'today' && !(pending && job.followUpDate! === today)) return false
      if (
        filters.followUp === 'week' &&
        !(pending && job.followUpDate! >= today && job.followUpDate! <= weekAhead)
      ) {
        return false
      }
    }

    if (filters.applied) {
      const applied = job.dateApplied
      if (filters.applied === 'last7' && !(applied && applied >= addDaysISO(today, -7))) return false
      if (filters.applied === 'last30' && !(applied && applied >= addDaysISO(today, -30))) return false
      if (filters.applied === 'last90' && !(applied && applied >= addDaysISO(today, -90))) return false
      if (filters.applied === 'older' && !(applied && applied < addDaysISO(today, -90))) return false
    }

    if (!query) return true
    const haystack = [
      job.companyName,
      job.jobTitle,
      job.location,
      job.recruiterName,
      job.recruiterEmail,
      job.referralName,
      job.notes,
      job.jobDescription,
      (job.tags ?? []).join(' '),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function sortJobs(jobs: Job[], sort: JobSort): Job[] {
  const list = [...jobs]
  switch (sort) {
    case 'oldest':
      return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    case 'company_asc':
      return list.sort((a, b) => a.companyName.localeCompare(b.companyName))
    case 'company_desc':
      return list.sort((a, b) => b.companyName.localeCompare(a.companyName))
    case 'role_asc':
      return list.sort((a, b) => a.jobTitle.localeCompare(b.jobTitle))
    case 'role_desc':
      return list.sort((a, b) => b.jobTitle.localeCompare(a.jobTitle))
    case 'priority':
      return list.sort(
        (a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority],
      )
    case 'status':
      return list.sort(
        (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
      )
    case 'applied_desc':
      return list.sort((a, b) => (b.dateApplied ?? '').localeCompare(a.dateApplied ?? ''))
    case 'applied_asc':
      return list.sort((a, b) => (a.dateApplied ?? '').localeCompare(b.dateApplied ?? ''))
    case 'newest':
    default:
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}
