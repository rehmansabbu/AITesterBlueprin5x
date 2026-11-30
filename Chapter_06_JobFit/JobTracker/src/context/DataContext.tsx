import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  ActivityEntry,
  ActivityType,
  AppNotification,
  AppSettings,
  Company,
  FollowUp,
  FollowUpType,
  ImportPreview,
  Interview,
  Job,
  JobInput,
  NotificationState,
  Resume,
  Status,
  ThemePreference,
} from '../types'
import {
  dbBulkPut,
  dbClear,
  dbDelete,
  dbPut,
  loadDatabase,
  saveSettings,
  type StoreName,
} from '../services/db'
import { buildDemoData } from '../services/seed'
import { statusLabel } from '../utils/constants'
import { addDaysISO, todayISO } from '../utils/date'
import { uid } from '../utils/format'

export interface FollowUpInput {
  jobId: string
  date: string
  type: FollowUpType
  notes?: string
}

export type InterviewInput = Omit<Interview, 'id' | 'createdAt' | 'updatedAt' | 'demo'>
export type CompanyInput = Omit<Company, 'id' | 'createdAt' | 'demo'>
export type ResumeInput = Omit<Resume, 'id' | 'createdAt' | 'updatedAt' | 'demo'>

interface DataContextValue {
  jobs: Job[]
  followups: FollowUp[]
  interviews: Interview[]
  companies: Company[]
  resumes: Resume[]
  activities: ActivityEntry[]
  notifications: AppNotification[]
  notificationStates: NotificationState[]
  unreadCount: number
  settings: AppSettings
  loading: boolean
  error: string | null
  saveJob: (data: JobInput, existing?: Job) => Promise<Job>
  deleteJob: (job: Job) => Promise<void>
  setJobStatus: (job: Job, status: Status) => Promise<void>
  reorderJobs: (updates: { id: string; status: Status; order: number }[]) => Promise<void>
  addJobNote: (jobId: string, text: string) => Promise<void>
  saveFollowUp: (data: FollowUpInput, existing?: FollowUp) => Promise<void>
  completeFollowUp: (followUp: FollowUp) => Promise<void>
  rescheduleFollowUp: (followUp: FollowUp, date: string) => Promise<void>
  deleteFollowUp: (followUp: FollowUp) => Promise<void>
  saveInterview: (data: InterviewInput, existing?: Interview) => Promise<void>
  deleteInterview: (interview: Interview) => Promise<void>
  saveCompany: (data: CompanyInput, existing?: Company) => Promise<void>
  deleteCompany: (company: Company) => Promise<void>
  saveResume: (data: ResumeInput, existing?: Resume) => Promise<void>
  deleteResume: (resume: Resume) => Promise<void>
  setTheme: (theme: ThemePreference) => Promise<void>
  markNotificationRead: (id: string, read: boolean) => Promise<void>
  dismissNotification: (id: string) => Promise<void>
  markAllNotificationsRead: () => Promise<void>
  importBackup: (preview: ImportPreview, mode: 'merge' | 'replace') => Promise<void>
  loadDemoData: () => Promise<void>
  removeDemoData: () => Promise<void>
  clearAllData: () => Promise<void>
}

const DEFAULT_SETTINGS: AppSettings = { theme: 'system' }
const ALL_STORES: StoreName[] = [
  'jobs',
  'followups',
  'interviews',
  'companies',
  'resumes',
  'activities',
  'notifications',
]

const DataContext = createContext<DataContextValue | null>(null)

function activityTypeForStatus(status: Status): ActivityType {
  if (status === 'offer') return 'offer_received'
  if (status === 'rejected') return 'job_rejected'
  if (status === 'applied') return 'application_submitted'
  return 'status_changed'
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const map = new Map(current.map((item) => [item.id, item]))
  for (const item of incoming) map.set(item.id, item)
  return [...map.values()]
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [followups, setFollowups] = useState<FollowUp[]>([])
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [resumes, setResumes] = useState<Resume[]>([])
  const [activities, setActivities] = useState<ActivityEntry[]>([])
  const [notificationStates, setNotificationStates] = useState<NotificationState[]>([])
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    loadDatabase()
      .then((snapshot) => {
        if (cancelled) return
        setJobs(snapshot.jobs)
        setFollowups(snapshot.followups)
        setInterviews(snapshot.interviews)
        setCompanies(snapshot.companies)
        setResumes(snapshot.resumes)
        setActivities(snapshot.activities)
        setNotificationStates(snapshot.notifications)
        if (snapshot.settings) setSettings({ ...DEFAULT_SETTINGS, ...snapshot.settings })
      })
      .catch((loadError: unknown) => {
        console.error(loadError)
        if (!cancelled) {
          setError('Could not open the local database. Check that browser storage is available.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches)
      root.classList.toggle('dark', dark)
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [settings.theme])

  const logActivity = useCallback(
    async (type: ActivityType, message: string, jobId?: string) => {
      const entry: ActivityEntry = {
        id: uid(),
        type,
        message,
        at: new Date().toISOString(),
        jobId,
      }
      setActivities((prev) => [entry, ...prev])
      await dbPut('activities', entry)
    },
    [],
  )

  const ensureCompany = useCallback(
    async (name: string) => {
      const clean = name.trim()
      if (!clean) return
      if (companies.some((company) => company.name.toLowerCase() === clean.toLowerCase())) return
      const company: Company = {
        id: uid(),
        name: clean,
        createdAt: new Date().toISOString(),
      }
      setCompanies((prev) => [...prev, company])
      await dbPut('companies', company)
    },
    [companies],
  )

  const syncFollowUp = useCallback(
    async (job: Job, previous?: Job) => {
      const date = job.followUpDate
      if (!date || job.followUpStatus === 'completed') return

      const pending = followups.find(
        (followUp) => followUp.jobId === job.id && followUp.status === 'pending',
      )

      if (pending) {
        if (pending.date !== date) {
          const updated: FollowUp = { ...pending, date }
          setFollowups((prev) =>
            prev.map((item) => (item.id === pending.id ? updated : item)),
          )
          await dbPut('followups', updated)
        }
        return
      }

      if (previous?.followUpDate === date) return

      const followUp: FollowUp = {
        id: uid(),
        jobId: job.id,
        company: job.companyName,
        role: job.jobTitle,
        date,
        type: 'email',
        notes: '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      setFollowups((prev) => [...prev, followUp])
      await dbPut('followups', followUp)
      await logActivity('follow_up_scheduled', `Follow-up scheduled for ${job.companyName}`, job.id)
    },
    [followups, logActivity],
  )

  const saveJob = useCallback(
    async (data: JobInput, existing?: Job): Promise<Job> => {
      const now = new Date().toISOString()

      if (existing) {
        const nextStatus = data.status ?? existing.status
        const updated: Job = { ...existing, ...data, status: nextStatus, updatedAt: now }
        setJobs((prev) => prev.map((job) => (job.id === existing.id ? updated : job)))
        await dbPut('jobs', updated)

        if (existing.status !== nextStatus) {
          await logActivity(
            activityTypeForStatus(nextStatus),
            `${existing.companyName}: ${statusLabel(existing.status)} → ${statusLabel(nextStatus)}`,
            updated.id,
          )
        } else {
          await logActivity('job_updated', `Updated ${updated.companyName} — ${updated.jobTitle}`, updated.id)
        }

        if (data.companyName && data.companyName !== existing.companyName) {
          await ensureCompany(data.companyName)
        }
        await syncFollowUp(updated, existing)
        return updated
      }

      const status = data.status ?? 'wishlist'
      const order =
        jobs
          .filter((job) => job.status === status)
          .reduce((max, job) => Math.max(max, job.order), 0) + 1

      const job: Job = {
        priority: 'medium',
        ...data,
        id: uid(),
        companyName: (data.companyName ?? '').trim(),
        jobTitle: (data.jobTitle ?? '').trim(),
        status,
        createdAt: now,
        updatedAt: now,
        order,
      }

      setJobs((prev) => [...prev, job])
      await dbPut('jobs', job)
      await logActivity(
        status === 'wishlist' ? 'job_created' : 'application_submitted',
        status === 'wishlist'
          ? `Saved ${job.companyName} — ${job.jobTitle}`
          : `Applied to ${job.companyName} — ${job.jobTitle}`,
        job.id,
      )
      await ensureCompany(job.companyName)
      await syncFollowUp(job)
      return job
    },
    [jobs, logActivity, ensureCompany, syncFollowUp],
  )

  const deleteJob = useCallback(
    async (job: Job) => {
      setJobs((prev) => prev.filter((item) => item.id !== job.id))
      await dbDelete('jobs', job.id)

      const relatedFollowups = followups.filter((item) => item.jobId === job.id)
      const relatedInterviews = interviews.filter((item) => item.jobId === job.id)
      for (const followUp of relatedFollowups) await dbDelete('followups', followUp.id)
      for (const interview of relatedInterviews) await dbDelete('interviews', interview.id)

      setFollowups((prev) => prev.filter((item) => item.jobId !== job.id))
      setInterviews((prev) => prev.filter((item) => item.jobId !== job.id))
      await logActivity('job_deleted', `Deleted ${job.companyName} — ${job.jobTitle}`)
    },
    [followups, interviews, logActivity],
  )

  const setJobStatus = useCallback(
    async (job: Job, status: Status) => {
      if (job.status === status) return
      const updated: Job = {
        ...job,
        status,
        dateApplied: job.dateApplied ?? (status !== 'wishlist' ? todayISO() : undefined),
        updatedAt: new Date().toISOString(),
      }
      setJobs((prev) => prev.map((item) => (item.id === job.id ? updated : item)))
      await dbPut('jobs', updated)
      await logActivity(
        activityTypeForStatus(status),
        `${job.companyName}: ${statusLabel(job.status)} → ${statusLabel(status)}`,
        job.id,
      )
    },
    [logActivity],
  )

  const reorderJobs = useCallback(
    async (updates: { id: string; status: Status; order: number }[]) => {
      const now = new Date().toISOString()
      const updateMap = new Map(updates.map((update) => [update.id, update]))
      const moved: { job: Job; status: Status }[] = []

      const next = jobs.map((job) => {
        const update = updateMap.get(job.id)
        if (!update) return job
        if (update.status !== job.status) moved.push({ job, status: update.status })
        return { ...job, status: update.status, order: update.order, updatedAt: now }
      })

      setJobs(next)
      await dbBulkPut('jobs', next.filter((job) => updateMap.has(job.id)))

      for (const item of moved) {
        await logActivity(
          activityTypeForStatus(item.status),
          `${item.job.companyName}: ${statusLabel(item.job.status)} → ${statusLabel(item.status)}`,
          item.job.id,
        )
      }
    },
    [jobs, logActivity],
  )

  const addJobNote = useCallback(
    async (jobId: string, text: string) => {
      const job = jobs.find((item) => item.id === jobId)
      if (!job || !text.trim()) return
      const note = { id: uid(), text: text.trim(), createdAt: new Date().toISOString() }
      const updated: Job = {
        ...job,
        noteEntries: [...(job.noteEntries ?? []), note],
        updatedAt: new Date().toISOString(),
      }
      setJobs((prev) => prev.map((item) => (item.id === jobId ? updated : item)))
      await dbPut('jobs', updated)
      await logActivity('note_added', `Note added to ${job.companyName}`, job.id)
    },
    [jobs, logActivity],
  )

  const saveFollowUp = useCallback(
    async (data: FollowUpInput, existing?: FollowUp) => {
      const job = jobs.find((item) => item.id === data.jobId)

      if (existing) {
        const updated: FollowUp = {
          ...existing,
          ...data,
          status: 'pending',
          completedAt: undefined,
        }
        setFollowups((prev) =>
          prev.map((item) => (item.id === existing.id ? updated : item)),
        )
        await dbPut('followups', updated)
        if (job) {
          const nextJob: Job = {
            ...job,
            followUpDate: data.date,
            followUpStatus: 'pending',
            updatedAt: new Date().toISOString(),
          }
          setJobs((prev) => prev.map((item) => (item.id === job.id ? nextJob : item)))
          await dbPut('jobs', nextJob)
        }
        await logActivity(
          'follow_up_scheduled',
          `Follow-up updated for ${updated.company}`,
          updated.jobId,
        )
        return
      }

      const followUp: FollowUp = {
        id: uid(),
        jobId: data.jobId,
        company: job?.companyName ?? 'Unknown company',
        role: job?.jobTitle ?? 'Unknown role',
        date: data.date,
        type: data.type,
        notes: data.notes ?? '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      setFollowups((prev) => [...prev, followUp])
      await dbPut('followups', followUp)

      if (job) {
        const nextJob: Job = {
          ...job,
          followUpDate: data.date,
          followUpStatus: 'pending',
          updatedAt: new Date().toISOString(),
        }
        setJobs((prev) => prev.map((item) => (item.id === job.id ? nextJob : item)))
        await dbPut('jobs', nextJob)
      }
      await logActivity(
        'follow_up_scheduled',
        `Follow-up scheduled for ${followUp.company}`,
        followUp.jobId,
      )
    },
    [jobs, logActivity],
  )

  const completeFollowUp = useCallback(
    async (followUp: FollowUp) => {
      const updated: FollowUp = {
        ...followUp,
        status: 'completed',
        completedAt: new Date().toISOString(),
      }
      setFollowups((prev) =>
        prev.map((item) => (item.id === followUp.id ? updated : item)),
      )
      await dbPut('followups', updated)

      const job = jobs.find((item) => item.id === followUp.jobId)
      if (job) {
        const nextJob: Job = {
          ...job,
          followUpStatus: 'completed',
          updatedAt: new Date().toISOString(),
        }
        setJobs((prev) => prev.map((item) => (item.id === job.id ? nextJob : item)))
        await dbPut('jobs', nextJob)
      }
      await logActivity(
        'follow_up_completed',
        `Follow-up completed for ${followUp.company}`,
        followUp.jobId,
      )
    },
    [jobs, logActivity],
  )

  const rescheduleFollowUp = useCallback(
    async (followUp: FollowUp, date: string) => {
      const updated: FollowUp = { ...followUp, date, status: 'pending', completedAt: undefined }
      setFollowups((prev) =>
        prev.map((item) => (item.id === followUp.id ? updated : item)),
      )
      await dbPut('followups', updated)

      const job = jobs.find((item) => item.id === followUp.jobId)
      if (job) {
        const nextJob: Job = {
          ...job,
          followUpDate: date,
          followUpStatus: 'pending',
          updatedAt: new Date().toISOString(),
        }
        setJobs((prev) => prev.map((item) => (item.id === job.id ? nextJob : item)))
        await dbPut('jobs', nextJob)
      }
      await logActivity(
        'follow_up_scheduled',
        `Follow-up rescheduled for ${followUp.company}`,
        followUp.jobId,
      )
    },
    [jobs, logActivity],
  )

  const deleteFollowUp = useCallback(async (followUp: FollowUp) => {
    setFollowups((prev) => prev.filter((item) => item.id !== followUp.id))
    await dbDelete('followups', followUp.id)
    const remaining = followups.filter(
      (item) => item.jobId === followUp.jobId && item.status === 'pending' && item.id !== followUp.id,
    )
    const job = jobs.find((item) => item.id === followUp.jobId)
    if (job && remaining.length === 0 && job.followUpDate === followUp.date) {
      const nextJob: Job = {
        ...job,
        followUpDate: undefined,
        followUpStatus: undefined,
        updatedAt: new Date().toISOString(),
      }
      setJobs((prev) => prev.map((item) => (item.id === job.id ? nextJob : item)))
      await dbPut('jobs', nextJob)
    }
  }, [followups, jobs])

  const saveInterview = useCallback(
    async (data: InterviewInput, existing?: Interview) => {
      const now = new Date().toISOString()
      const job = jobs.find((item) => item.id === data.jobId)

      if (existing) {
        const updated: Interview = { ...existing, ...data, updatedAt: now }
        setInterviews((prev) =>
          prev.map((item) => (item.id === existing.id ? updated : item)),
        )
        await dbPut('interviews', updated)
        await logActivity(
          'interview_updated',
          `Interview updated for ${job?.companyName ?? 'a job'}`,
          updated.jobId,
        )
        return
      }

      const interview: Interview = {
        ...data,
        id: uid(),
        createdAt: now,
        updatedAt: now,
      }
      setInterviews((prev) => [...prev, interview])
      await dbPut('interviews', interview)
      await logActivity(
        'interview_added',
        `Interview scheduled with ${job?.companyName ?? 'a company'} — ${interview.round}`,
        interview.jobId,
      )
    },
    [jobs, logActivity],
  )

  const deleteInterview = useCallback(async (interview: Interview) => {
    setInterviews((prev) => prev.filter((item) => item.id !== interview.id))
    await dbDelete('interviews', interview.id)
  }, [])

  const saveCompany = useCallback(
    async (data: CompanyInput, existing?: Company) => {
      const cleanName = data.name.trim()
      if (existing) {
        const updated: Company = { ...existing, ...data, name: cleanName }
        setCompanies((prev) =>
          prev.map((item) => (item.id === existing.id ? updated : item)),
        )
        await dbPut('companies', updated)
        return
      }
      const duplicate = companies.find(
        (item) => item.name.toLowerCase() === cleanName.toLowerCase(),
      )
      if (duplicate) {
        throw new Error('A company with this name already exists.')
      }
      const company: Company = {
        ...data,
        id: uid(),
        name: cleanName,
        createdAt: new Date().toISOString(),
      }
      setCompanies((prev) => [...prev, company])
      await dbPut('companies', company)
    },
    [companies],
  )

  const deleteCompany = useCallback(async (company: Company) => {
    setCompanies((prev) => prev.filter((item) => item.id !== company.id))
    await dbDelete('companies', company.id)
  }, [])

  const saveResume = useCallback(
    async (data: ResumeInput, existing?: Resume) => {
      const now = new Date().toISOString()
      let nextResumes: Resume[]

      if (existing) {
        const updated: Resume = { ...existing, ...data, updatedAt: now }
        nextResumes = resumes.map((item) => (item.id === existing.id ? updated : item))
        await dbPut('resumes', updated)

        if (existing.name !== updated.name) {
          const affectedJobs = jobs.filter((job) => job.resumeId === existing.id)
          const nextJobs = affectedJobs.map((job) => ({
            ...job,
            resumeName: updated.name,
            updatedAt: now,
          }))
          if (nextJobs.length > 0) {
            const map = new Map(nextJobs.map((job) => [job.id, job]))
            setJobs((prev) => prev.map((job) => map.get(job.id) ?? job))
            await dbBulkPut('jobs', nextJobs)
          }
        }
      } else {
        const resume: Resume = {
          ...data,
          id: uid(),
          createdAt: now,
          updatedAt: now,
        }
        nextResumes = [...resumes, resume]
        await dbPut('resumes', resume)
      }

      if (data.preferred) {
        const changed: Resume[] = []
        nextResumes = nextResumes.map((item) => {
          const shouldPrefer = item.id === (existing?.id ?? nextResumes[nextResumes.length - 1].id)
          if (item.preferred !== shouldPrefer) {
            const next = { ...item, preferred: shouldPrefer, updatedAt: now }
            changed.push(next)
            return next
          }
          return item
        })
        if (changed.length > 0) await dbBulkPut('resumes', changed)
      }

      setResumes(nextResumes)
    },
    [resumes, jobs],
  )

  const deleteResume = useCallback(
    async (resume: Resume) => {
      setResumes((prev) => prev.filter((item) => item.id !== resume.id))
      await dbDelete('resumes', resume.id)

      const affected = jobs.filter((job) => job.resumeId === resume.id)
      if (affected.length > 0) {
        const now = new Date().toISOString()
        const nextJobs = affected.map((job) => ({
          ...job,
          resumeId: undefined,
          updatedAt: now,
        }))
        const map = new Map(nextJobs.map((job) => [job.id, job]))
        setJobs((prev) => prev.map((job) => map.get(job.id) ?? job))
        await dbBulkPut('jobs', nextJobs)
      }
    },
    [jobs],
  )

  const setTheme = useCallback(
    async (theme: ThemePreference) => {
      const next = { ...settings, theme }
      setSettings(next)
      await saveSettings(next)
    },
    [settings],
  )

  const persistNotification = useCallback(
    async (id: string, patch: Partial<NotificationState>) => {
      const existing = notificationStates.find((item) => item.id === id) ?? {
        id,
        read: false,
        dismissed: false,
      }
      const next: NotificationState = { ...existing, ...patch }
      setNotificationStates((prev) => [...prev.filter((item) => item.id !== id), next])
      await dbPut('notifications', next)
    },
    [notificationStates],
  )

  const markNotificationRead = useCallback(
    async (id: string, read: boolean) => {
      await persistNotification(id, { read })
    },
    [persistNotification],
  )

  const dismissNotification = useCallback(
    async (id: string) => {
      await persistNotification(id, { dismissed: true })
    },
    [persistNotification],
  )

  const notifications = useMemo<AppNotification[]>(() => {
    const states = new Map(notificationStates.map((item) => [item.id, item]))
    const today = todayISO()
    const horizon = addDaysISO(today, 7)
    const list: AppNotification[] = []

    for (const followUp of followups) {
      if (followUp.status !== 'pending' || followUp.date > today) continue
      list.push({
        id: `followup:${followUp.id}`,
        type: 'follow_up',
        title: followUp.date === today ? 'Follow-up due today' : 'Follow-up overdue',
        body: `${followUp.company} — ${followUp.role}`,
        date: followUp.date,
        jobId: followUp.jobId,
      })
    }

    for (const interview of interviews) {
      if (interview.status !== 'scheduled') continue
      const date = interview.dateTime.slice(0, 10)
      if (date < today || date > horizon) continue
      const job = jobs.find((item) => item.id === interview.jobId)
      list.push({
        id: `interview:${interview.id}`,
        type: 'interview',
        title: date === today ? 'Interview today' : 'Upcoming interview',
        body: `${job?.companyName ?? 'Company'} — ${interview.round}`,
        date,
        jobId: interview.jobId,
      })
    }

    return list
      .filter((item) => !states.get(item.id)?.dismissed)
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [followups, interviews, notificationStates, jobs])

  const unreadCount = useMemo(() => {
    const read = new Map(notificationStates.map((item) => [item.id, item.read]))
    return notifications.filter((item) => !read.get(item.id)).length
  }, [notifications, notificationStates])

  const markAllNotificationsRead = useCallback(async () => {
    const changed: NotificationState[] = []
    const next = notificationStates.map((item) => item)
    for (const notification of notifications) {
      const existing = notificationStates.find((item) => item.id === notification.id)
      if (existing?.read) continue
      const state: NotificationState = existing
        ? { ...existing, read: true }
        : { id: notification.id, read: true, dismissed: false }
      changed.push(state)
      const index = next.findIndex((item) => item.id === state.id)
      if (index >= 0) next[index] = state
      else next.push(state)
    }
    setNotificationStates(next)
    await dbBulkPut('notifications', changed)
  }, [notificationStates, notifications])

  const importBackup = useCallback(
    async (preview: ImportPreview, mode: 'merge' | 'replace') => {
      const backup = preview.data

      if (mode === 'replace') {
        for (const store of ALL_STORES) await dbClear(store)

        setJobs(backup.jobs)
        setInterviews(backup.interviews)
        setFollowups(backup.followups)
        setCompanies(backup.companies)
        setResumes(backup.resumes)
        setActivities(backup.activities)
        setNotificationStates([])

        await dbBulkPut('jobs', backup.jobs)
        await dbBulkPut('interviews', backup.interviews)
        await dbBulkPut('followups', backup.followups)
        await dbBulkPut('companies', backup.companies)
        await dbBulkPut('resumes', backup.resumes)
        await dbBulkPut('activities', backup.activities)

        if (backup.settings) {
          const nextSettings = { ...settings, ...backup.settings }
          setSettings(nextSettings)
          await saveSettings(nextSettings)
        }
      } else {
        const nextJobs = mergeById(jobs, backup.jobs)
        const nextInterviews = mergeById(interviews, backup.interviews)
        const nextFollowups = mergeById(followups, backup.followups)
        const nextCompanies = mergeById(companies, backup.companies)
        const nextResumes = mergeById(resumes, backup.resumes)
        const nextActivities = mergeById(activities, backup.activities)

        setJobs(nextJobs)
        setInterviews(nextInterviews)
        setFollowups(nextFollowups)
        setCompanies(nextCompanies)
        setResumes(nextResumes)
        setActivities(nextActivities)

        await dbBulkPut('jobs', backup.jobs)
        await dbBulkPut('interviews', backup.interviews)
        await dbBulkPut('followups', backup.followups)
        await dbBulkPut('companies', backup.companies)
        await dbBulkPut('resumes', backup.resumes)
        await dbBulkPut('activities', backup.activities)
      }

      await logActivity(
        'data_imported',
        `Imported ${preview.counts.jobs} jobs (${mode === 'merge' ? 'merged with' : 'replaced'} existing data)`,
      )
    },
    [jobs, interviews, followups, companies, resumes, activities, settings, logActivity],
  )

  const loadDemoData = useCallback(async () => {
    const demo = buildDemoData()
    const nextJobs = mergeById(jobs, demo.jobs)
    const nextInterviews = mergeById(interviews, demo.interviews)
    const nextFollowups = mergeById(followups, demo.followups)
    const nextCompanies = mergeById(companies, demo.companies)
    const nextResumes = mergeById(resumes, demo.resumes)

    setJobs(nextJobs)
    setInterviews(nextInterviews)
    setFollowups(nextFollowups)
    setCompanies(nextCompanies)
    setResumes(nextResumes)
    setActivities((prev) => mergeById(prev, demo.activities))

    await dbBulkPut('jobs', demo.jobs)
    await dbBulkPut('interviews', demo.interviews)
    await dbBulkPut('followups', demo.followups)
    await dbBulkPut('companies', demo.companies)
    await dbBulkPut('resumes', demo.resumes)
    await dbBulkPut('activities', demo.activities)
    await logActivity('demo_loaded', 'Loaded demo data')
  }, [jobs, interviews, followups, companies, resumes, logActivity])

  const removeDemoData = useCallback(async () => {
    const demoJobIds = new Set(jobs.filter((job) => job.demo).map((job) => job.id))
    const demoJobs = jobs.filter((job) => job.demo)
    const demoInterviews = interviews.filter(
      (interview) => interview.demo || demoJobIds.has(interview.jobId),
    )
    const demoFollowups = followups.filter(
      (followup) => followup.demo || demoJobIds.has(followup.jobId),
    )
    const demoCompanies = companies.filter((company) => company.demo)
    const demoResumes = resumes.filter((resume) => resume.demo)
    const demoActivities = activities.filter(
      (activity) => activity.demo || (activity.jobId && demoJobIds.has(activity.jobId)),
    )

    setJobs((prev) => prev.filter((job) => !job.demo))
    setInterviews((prev) =>
      prev.filter((interview) => !interview.demo && !demoJobIds.has(interview.jobId)),
    )
    setFollowups((prev) =>
      prev.filter((followup) => !followup.demo && !demoJobIds.has(followup.jobId)),
    )
    setCompanies((prev) => prev.filter((company) => !company.demo))
    setResumes((prev) => prev.filter((resume) => !resume.demo))
    setActivities((prev) =>
      prev.filter(
        (activity) => !activity.demo && !(activity.jobId && demoJobIds.has(activity.jobId)),
      ),
    )

    for (const job of demoJobs) await dbDelete('jobs', job.id)
    for (const interview of demoInterviews) await dbDelete('interviews', interview.id)
    for (const followup of demoFollowups) await dbDelete('followups', followup.id)
    for (const company of demoCompanies) await dbDelete('companies', company.id)
    for (const resume of demoResumes) await dbDelete('resumes', resume.id)
    for (const activity of demoActivities) await dbDelete('activities', activity.id)
  }, [jobs, interviews, followups, companies, resumes, activities])

  const clearAllData = useCallback(async () => {
    for (const store of ALL_STORES) await dbClear(store)
    setJobs([])
    setInterviews([])
    setFollowups([])
    setCompanies([])
    setResumes([])
    setActivities([])
    setNotificationStates([])
  }, [])

  const value: DataContextValue = {
    jobs,
    followups,
    interviews,
    companies,
    resumes,
    activities,
    notifications,
    notificationStates,
    unreadCount,
    settings,
    loading,
    error,
    saveJob,
    deleteJob,
    setJobStatus,
    reorderJobs,
    addJobNote,
    saveFollowUp,
    completeFollowUp,
    rescheduleFollowUp,
    deleteFollowUp,
    saveInterview,
    deleteInterview,
    saveCompany,
    deleteCompany,
    saveResume,
    deleteResume,
    setTheme,
    markNotificationRead,
    dismissNotification,
    markAllNotificationsRead,
    importBackup,
    loadDemoData,
    removeDemoData,
    clearAllData,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used inside a DataProvider')
  return context
}
