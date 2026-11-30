import type {
  EmploymentType,
  FollowUpType,
  InterviewStatus,
  InterviewType,
  Priority,
  Status,
  WorkMode,
} from '../types'

export interface StatusConfig {
  value: Status
  label: string
  hex: string
  dot: string
  badge: string
  border: string
}

export const STATUSES: StatusConfig[] = [
  {
    value: 'wishlist',
    label: 'Wishlist',
    hex: '#94a3b8',
    dot: 'bg-slate-400',
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    border: 'border-l-slate-400',
  },
  {
    value: 'applied',
    label: 'Applied',
    hex: '#3b82f6',
    dot: 'bg-blue-500',
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
    border: 'border-l-blue-500',
  },
  {
    value: 'follow_up',
    label: 'Follow-up',
    hex: '#f59e0b',
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    border: 'border-l-amber-500',
  },
  {
    value: 'interview',
    label: 'Interview',
    hex: '#8b5cf6',
    dot: 'bg-violet-500',
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
    border: 'border-l-violet-500',
  },
  {
    value: 'offer',
    label: 'Offer',
    hex: '#10b981',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    border: 'border-l-emerald-500',
  },
  {
    value: 'rejected',
    label: 'Rejected',
    hex: '#f43f5e',
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    border: 'border-l-rose-500',
  },
]

export const STATUS_MAP: Record<Status, StatusConfig> = Object.fromEntries(
  STATUSES.map((status) => [status.value, status]),
) as Record<Status, StatusConfig>

export const statusLabel = (status?: Status): string =>
  status ? STATUS_MAP[status].label : '—'

export interface PriorityConfig {
  value: Priority
  label: string
  badge: string
  dot: string
}

export const PRIORITIES: PriorityConfig[] = [
  {
    value: 'low',
    label: 'Low',
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    dot: 'bg-slate-400',
  },
  {
    value: 'medium',
    label: 'Medium',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  {
    value: 'high',
    label: 'High',
    badge: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
    dot: 'bg-orange-500',
  },
]

export const PRIORITY_MAP: Record<Priority, PriorityConfig> = Object.fromEntries(
  PRIORITIES.map((priority) => [priority.value, priority]),
) as Record<Priority, PriorityConfig>

export const WORK_MODES: { value: WorkMode; label: string }[] = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'Onsite' },
]

export const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'freelance', label: 'Freelance' },
]

export const INTERVIEW_TYPES: { value: InterviewType; label: string }[] = [
  { value: 'hr_screening', label: 'HR Screening' },
  { value: 'recruiter_call', label: 'Recruiter Call' },
  { value: 'technical', label: 'Technical Interview' },
  { value: 'coding', label: 'Coding Interview' },
  { value: 'automation', label: 'Automation Interview' },
  { value: 'managerial', label: 'Managerial Interview' },
  { value: 'client', label: 'Client Interview' },
  { value: 'final', label: 'Final Interview' },
  { value: 'other', label: 'Other' },
]

export const INTERVIEW_STATUSES: { value: InterviewStatus; label: string }[] = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'completed', label: 'Completed' },
  { value: 'rescheduled', label: 'Rescheduled' },
  { value: 'cancelled', label: 'Cancelled' },
]

export const FOLLOW_UP_TYPES: { value: FollowUpType; label: string }[] = [
  { value: 'email', label: 'Email' },
  { value: 'call', label: 'Call' },
  { value: 'linkedin', label: 'LinkedIn message' },
  { value: 'other', label: 'Other' },
]

export const JOB_SOURCES = [
  'LinkedIn',
  'Naukri',
  'Indeed',
  'Wellfound',
  'Referral',
  'Company website',
  'Recruiter',
  'Other',
]

export const labelFor = <T extends string>(
  list: { value: T; label: string }[],
  value?: T,
): string => list.find((item) => item.value === value)?.label ?? '—'
