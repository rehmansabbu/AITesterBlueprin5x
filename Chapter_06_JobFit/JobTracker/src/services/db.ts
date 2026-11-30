import { openDB, type DBSchema } from 'idb'
import type {
  ActivityEntry,
  AppSettings,
  Company,
  FollowUp,
  Interview,
  Job,
  NotificationState,
  Resume,
} from '../types'

export interface CareerDB extends DBSchema {
  jobs: { key: string; value: Job; indexes: { 'by-status': string } }
  followups: { key: string; value: FollowUp; indexes: { 'by-job': string } }
  interviews: { key: string; value: Interview; indexes: { 'by-job': string } }
  companies: { key: string; value: Company }
  resumes: { key: string; value: Resume }
  activities: { key: string; value: ActivityEntry }
  notifications: { key: string; value: NotificationState }
  preferences: { key: string; value: unknown }
}

export const DB_NAME = 'careerflow'
export const DB_VERSION = 1

export const dbPromise = openDB<CareerDB>(DB_NAME, DB_VERSION, {
  upgrade(database) {
    database.createObjectStore('jobs', { keyPath: 'id' }).createIndex('by-status', 'status')
    database
      .createObjectStore('followups', { keyPath: 'id' })
      .createIndex('by-job', 'jobId')
    database
      .createObjectStore('interviews', { keyPath: 'id' })
      .createIndex('by-job', 'jobId')
    database.createObjectStore('companies', { keyPath: 'id' })
    database.createObjectStore('resumes', { keyPath: 'id' })
    database.createObjectStore('activities', { keyPath: 'id' })
    database.createObjectStore('notifications', { keyPath: 'id' })
    database.createObjectStore('preferences')
  },
})

export type StoreName =
  | 'jobs'
  | 'followups'
  | 'interviews'
  | 'companies'
  | 'resumes'
  | 'activities'
  | 'notifications'

export interface DatabaseSnapshot {
  jobs: Job[]
  followups: FollowUp[]
  interviews: Interview[]
  companies: Company[]
  resumes: Resume[]
  activities: ActivityEntry[]
  notifications: NotificationState[]
  settings?: AppSettings
}

export async function loadDatabase(): Promise<DatabaseSnapshot> {
  const db = await dbPromise
  const [jobs, followups, interviews, companies, resumes, activities, notifications, settings] =
    await Promise.all([
      db.getAll('jobs'),
      db.getAll('followups'),
      db.getAll('interviews'),
      db.getAll('companies'),
      db.getAll('resumes'),
      db.getAll('activities'),
      db.getAll('notifications'),
      db.get('preferences', 'settings'),
    ])

  return {
    jobs,
    followups,
    interviews,
    companies,
    resumes,
    activities,
    notifications,
    settings: settings as AppSettings | undefined,
  }
}

export async function dbGetAll<T>(store: StoreName): Promise<T[]> {
  const db = await dbPromise
  return (await db.getAll(store as 'jobs')) as unknown as T[]
}

export async function dbPut<T>(store: StoreName, value: T): Promise<void> {
  const db = await dbPromise
  await db.put(store as 'jobs', value as unknown as Job)
}

export async function dbBulkPut<T>(store: StoreName, values: T[]): Promise<void> {
  if (values.length === 0) return
  const db = await dbPromise
  const transaction = db.transaction(store as 'jobs', 'readwrite')
  for (const value of values) {
    void transaction.store.put(value as unknown as Job)
  }
  await transaction.done
}

export async function dbDelete(store: StoreName, key: string): Promise<void> {
  const db = await dbPromise
  await db.delete(store as 'jobs', key)
}

export async function dbClear(store: StoreName): Promise<void> {
  const db = await dbPromise
  await db.clear(store as 'jobs')
}

export async function getSettings(): Promise<AppSettings | undefined> {
  const db = await dbPromise
  return (await db.get('preferences', 'settings')) as AppSettings | undefined
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await dbPromise
  await db.put('preferences', settings, 'settings')
}
