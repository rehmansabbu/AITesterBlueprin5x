export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const todayISO = (): string => toISODate(new Date())

/** Parse a date-only string as a local date (avoids UTC off-by-one). */
export function parseDateOnly(value?: string): Date | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (match) {
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    return Number.isNaN(date.getTime()) ? null : date
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function parseDateTime(value?: string): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function daysSince(value?: string): number | null {
  const date = parseDateOnly(value)
  if (!date) return null
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.max(0, Math.round((today.getTime() - start.getTime()) / 86400000))
}

export function formatDate(value?: string): string {
  const date = parseDateOnly(value)
  if (!date) return '—'
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatShortDate(value?: string): string {
  const date = parseDateOnly(value)
  if (!date) return '—'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function formatDateTime(value?: string): string {
  const date = parseDateTime(value)
  if (!date) return '—'
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatTime(value?: string): string {
  const date = parseDateTime(value)
  if (!date) return '—'
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function formatFriendlyDate(value?: string): string {
  const date = parseDateOnly(value)
  if (!date) return 'No date'
  const diff = daysSince(value)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff === 2) return '2 days ago'
  return formatDate(value)
}

export function relativeDueDate(value?: string): string {
  const date = parseDateOnly(value)
  if (!date) return 'No date'
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = Math.round((date.getTime() - today.getTime()) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff > 1) return `In ${diff} days`
  return `${Math.abs(diff)} days overdue`
}

export function addDaysISO(value: string, days: number): string {
  const date = parseDateOnly(value) ?? new Date()
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function isBeforeToday(value?: string): boolean {
  if (!value) return false
  return value.slice(0, 10) < todayISO()
}

export function isToday(value?: string): boolean {
  if (!value) return false
  return value.slice(0, 10) === todayISO()
}

export function formatRelativeTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const diff = Date.now() - date.getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function timezoneLabel(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return 'UTC'
  }
}

export function startOfMonth(year: number, month: number): Date {
  return new Date(year, month, 1)
}

export function monthMatrix(year: number, month: number): Date[] {
  const first = startOfMonth(year, month)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - offset)
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return date
  })
}
