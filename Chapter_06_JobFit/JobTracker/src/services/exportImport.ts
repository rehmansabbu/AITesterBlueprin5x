import type { BackupData, BackupFile, ImportPreview, Job } from '../types'

export const BACKUP_SCHEMA_VERSION = 1

export function buildBackup(data: BackupData): BackupFile {
  return {
    app: 'CareerFlow',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  }
}

function triggerDownload(blob: Blob, filename: string, type: string): void {
  const withType = blob.type ? blob : new Blob([blob], { type })
  const url = URL.createObjectURL(withType)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function downloadJson(backup: BackupFile): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  triggerDownload(blob, `careerflow-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json')
}

export function downloadCsv(jobs: Job[]): void {
  const headers = [
    'Company',
    'Role',
    'Status',
    'Priority',
    'Location',
    'Work mode',
    'Employment type',
    'Salary min',
    'Salary max',
    'Currency',
    'Date applied',
    'Resume',
    'Source',
    'Job URL',
    'Follow-up date',
    'Recruiter',
    'Recruiter email',
    'Tags',
    'Notes',
  ]

  const rows = jobs.map((job) => [
    job.companyName,
    job.jobTitle,
    job.status,
    job.priority,
    job.location ?? '',
    job.workMode ?? '',
    job.employmentType ?? '',
    job.salaryMin ?? '',
    job.salaryMax ?? '',
    job.salaryCurrency ?? '',
    job.dateApplied ?? '',
    job.resumeName ?? '',
    job.jobSource ?? '',
    job.jobUrl ?? '',
    job.followUpDate ?? '',
    job.recruiterName ?? '',
    job.recruiterEmail ?? '',
    (job.tags ?? []).join('; '),
    job.notes ?? '',
  ])

  const escape = (value: unknown) =>
    `"${String(value ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`
  const csv = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\r\n')
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' })
  triggerDownload(blob, `careerflow-applications-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function requireString(record: Record<string, unknown>, key: string, label: string): string {
  const value = record[key]
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${label} is missing required field "${key}".`)
  }
  return value
}

function uniqueById<T extends { id: string }>(items: T[], label: string): T[] {
  const seen = new Map<string, T>()
  for (const item of items) {
    if (!isRecord(item) || typeof item.id !== 'string') {
      throw new Error(`${label} contains a record without an id.`)
    }
    seen.set(item.id, item)
  }
  return [...seen.values()]
}

export async function parseBackupFile(file: File): Promise<ImportPreview> {
  const text = await file.text()
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('That file is not valid JSON.')
  }

  if (!isRecord(parsed) || !isRecord(parsed.data)) {
    throw new Error('This file is not a CareerFlow backup.')
  }
  if (typeof parsed.schemaVersion !== 'number') {
    throw new Error('Backup is missing its schema version.')
  }
  if (parsed.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new Error('This backup was created by a newer version of CareerFlow.')
  }

  const data = parsed.data as Record<string, unknown>
  const array = (key: string): unknown[] => {
    const value = data[key]
    if (value === undefined) return []
    if (!Array.isArray(value)) throw new Error(`Backup field "${key}" must be an array.`)
    return value
  }

  const jobs = uniqueById(
    array('jobs').map((record) => {
      if (!isRecord(record)) throw new Error('Jobs contain an invalid record.')
      const job = record as unknown as Job
      requireString(record, 'companyName', 'Job')
      requireString(record, 'jobTitle', 'Job')
      requireString(record, 'status', 'Job')
      return job
    }),
    'Jobs',
  )
  const interviews = uniqueById(
    array('interviews').map((record) => {
      if (!isRecord(record)) throw new Error('Interviews contain an invalid record.')
      requireString(record, 'jobId', 'Interview')
      requireString(record, 'dateTime', 'Interview')
      return record as unknown as ImportPreview['data']['interviews'][number]
    }),
    'Interviews',
  )
  const followups = uniqueById(
    array('followups').map((record) => {
      if (!isRecord(record)) throw new Error('Follow-ups contain an invalid record.')
      requireString(record, 'jobId', 'Follow-up')
      requireString(record, 'date', 'Follow-up')
      return record as unknown as ImportPreview['data']['followups'][number]
    }),
    'Follow-ups',
  )
  const companies = uniqueById(
    array('companies').map((record) => {
      if (!isRecord(record)) throw new Error('Companies contain an invalid record.')
      requireString(record, 'name', 'Company')
      return record as unknown as ImportPreview['data']['companies'][number]
    }),
    'Companies',
  )
  const resumes = uniqueById(
    array('resumes').map((record) => {
      if (!isRecord(record)) throw new Error('Resumes contain an invalid record.')
      requireString(record, 'name', 'Resume')
      return record as unknown as ImportPreview['data']['resumes'][number]
    }),
    'Resumes',
  )
  const activities = array('activities').map((record) => {
    if (!isRecord(record)) throw new Error('Activity history contains an invalid record.')
    requireString(record, 'message', 'Activity')
    return record as unknown as ImportPreview['data']['activities'][number]
  })

  const backup: BackupFile = {
    app: 'CareerFlow',
    schemaVersion: parsed.schemaVersion,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    data: {
      jobs,
      interviews,
      followups,
      companies,
      resumes,
      activities,
      settings:
        isRecord(data.settings) &&
        (data.settings.theme === 'light' ||
          data.settings.theme === 'dark' ||
          data.settings.theme === 'system')
          ? { theme: data.settings.theme }
          : undefined,
    },
  }

  return {
    ...backup,
    counts: {
      jobs: jobs.length,
      interviews: interviews.length,
      followups: followups.length,
      companies: companies.length,
      resumes: resumes.length,
    },
  }
}
