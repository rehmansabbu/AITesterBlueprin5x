export type Status =
  | 'wishlist'
  | 'applied'
  | 'follow_up'
  | 'interview'
  | 'offer'
  | 'rejected'

export type Priority = 'low' | 'medium' | 'high'

export type WorkMode = 'remote' | 'hybrid' | 'onsite'

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'freelance'

export type FollowUpStatus = 'pending' | 'completed'

export type FollowUpType = 'email' | 'call' | 'linkedin' | 'other'

export type InterviewStatus = 'scheduled' | 'completed' | 'rescheduled' | 'cancelled'

export type InterviewType =
  | 'hr_screening'
  | 'recruiter_call'
  | 'technical'
  | 'coding'
  | 'automation'
  | 'managerial'
  | 'client'
  | 'final'
  | 'other'

export type ActivityType =
  | 'job_created'
  | 'job_updated'
  | 'job_deleted'
  | 'status_changed'
  | 'application_submitted'
  | 'follow_up_scheduled'
  | 'follow_up_completed'
  | 'interview_added'
  | 'interview_updated'
  | 'offer_received'
  | 'job_rejected'
  | 'note_added'
  | 'data_imported'
  | 'demo_loaded'

export type ThemePreference = 'light' | 'dark' | 'system'

export interface JobNote {
  id: string
  text: string
  createdAt: string
}

export interface Job {
  id: string
  companyName: string
  jobTitle: string
  status: Status
  priority: Priority
  createdAt: string
  updatedAt: string
  order: number
  jobUrl?: string
  companyWebsite?: string
  companyLogo?: string
  location?: string
  workMode?: WorkMode
  employmentType?: EmploymentType
  salaryMin?: number
  salaryMax?: number
  salaryCurrency?: string
  salaryPeriod?: string
  dateApplied?: string
  resumeId?: string
  resumeName?: string
  jobSource?: string
  recruiterName?: string
  recruiterEmail?: string
  recruiterPhone?: string
  referralName?: string
  followUpDate?: string
  followUpStatus?: FollowUpStatus
  jobDescription?: string
  notes?: string
  tags?: string[]
  noteEntries?: JobNote[]
  demo?: boolean
}

export type JobInput = Partial<Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'order'>> & {
  companyName: string
  jobTitle: string
}

export interface FollowUp {
  id: string
  jobId: string
  company: string
  role: string
  date: string
  type: FollowUpType
  notes: string
  status: FollowUpStatus
  createdAt: string
  completedAt?: string
  demo?: boolean
}

export interface Interview {
  id: string
  jobId: string
  round: string
  type: InterviewType
  dateTime: string
  timezone: string
  interviewer?: string
  meetingLink?: string
  duration?: number
  status: InterviewStatus
  prepNotes?: string
  topics?: string
  questions?: string
  feedback?: string
  result?: string
  nextRoundDate?: string
  createdAt: string
  updatedAt: string
  demo?: boolean
}

export interface Company {
  id: string
  name: string
  website?: string
  industry?: string
  location?: string
  notes?: string
  links?: string
  research?: string
  createdAt: string
  demo?: boolean
}

export interface Resume {
  id: string
  name: string
  fileName?: string
  targetRole?: string
  version?: string
  skillsFocus?: string
  notes?: string
  preferred: boolean
  createdAt: string
  updatedAt: string
  demo?: boolean
}

export interface ActivityEntry {
  id: string
  type: ActivityType
  message: string
  at: string
  jobId?: string
  demo?: boolean
}

export interface NotificationState {
  id: string
  read: boolean
  dismissed: boolean
}

export interface AppNotification {
  id: string
  type: 'follow_up' | 'interview'
  title: string
  body: string
  date: string
  jobId?: string
}

export interface AppSettings {
  theme: ThemePreference
}

export interface BackupData {
  jobs: Job[]
  interviews: Interview[]
  followups: FollowUp[]
  companies: Company[]
  resumes: Resume[]
  activities: ActivityEntry[]
  settings?: AppSettings
}

export interface BackupFile {
  app: 'CareerFlow'
  schemaVersion: number
  exportedAt: string
  data: BackupData
}

export interface ImportPreview extends BackupFile {
  counts: {
    jobs: number
    interviews: number
    followups: number
    companies: number
    resumes: number
  }
}
