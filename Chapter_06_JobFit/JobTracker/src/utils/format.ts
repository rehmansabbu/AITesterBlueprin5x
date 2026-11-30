import type { Job } from '../types'

export function cn(...values: (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(' ')
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export function formatSalary(job: Job): string {
  const { salaryMin, salaryMax, salaryCurrency = '', salaryPeriod = 'year' } = job
  const currency = salaryCurrency.trim()
  const period = salaryPeriod === 'month' ? '/mo' : salaryPeriod === 'hour' ? '/hr' : '/yr'
  const inr = currency.includes('₹') || currency.toUpperCase() === 'INR'
  const fmt = (value: number) => {
    if (inr && value >= 100000) {
      const lakh = value / 100000
      return `${Number.isInteger(lakh) ? lakh : lakh.toFixed(1)}L`
    }
    if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace(/\.0$/, '')}M`
    if (value >= 1000) return `${Math.round(value / 1000)}k`
    return `${value}`
  }

  if (salaryMin && salaryMax) return `${currency}${fmt(salaryMin)}–${fmt(salaryMax)}${period}`.trim()
  if (salaryMin) return `${currency}${fmt(salaryMin)}+${period}`.trim()
  if (salaryMax) return `Up to ${currency}${fmt(salaryMax)}${period}`.trim()
  return ''
}

export function salaryRangeText(job: Job): string {
  return formatSalary(job) || '—'
}

export function companyColor(name: string): string {
  const palette = [
    'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  ]
  let hash = 0
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 997
  }
  return palette[hash % palette.length]
}

export function parseTags(value: string): string[] {
  return [
    ...new Set(
      value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ]
}

export function truncate(value: string, length = 80): string {
  return value.length > length ? `${value.slice(0, length).trimEnd()}…` : value
}
