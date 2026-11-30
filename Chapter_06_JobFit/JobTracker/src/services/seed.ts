import type {
  ActivityEntry,
  Company,
  FollowUp,
  Interview,
  Job,
  Resume,
} from '../types'
import { toISODate } from '../utils/date'
import { uid } from '../utils/format'

function daysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return toISODate(date)
}

function daysAhead(days: number): string {
  return daysAgo(-days)
}

function at(date: string, hour: number, minute = 0): string {
  return `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export interface DemoData {
  jobs: Job[]
  followups: FollowUp[]
  interviews: Interview[]
  companies: Company[]
  resumes: Resume[]
  activities: ActivityEntry[]
}

export function buildDemoData(): DemoData {
  const now = new Date().toISOString()
  const resumeQa: Resume = {
    id: 'demo-resume-qa',
    name: 'QA_Lead_Resume',
    fileName: 'qa-lead-2026.pdf',
    targetRole: 'QA Lead / SDET',
    version: 'v4',
    skillsFocus: 'Automation, Playwright, API testing, leadership',
    notes: 'Strongest version for leadership roles.',
    preferred: true,
    createdAt: now,
    updatedAt: now,
    demo: true,
  }
  const resumeSde: Resume = {
    id: 'demo-resume-sde',
    name: 'SDE_Resume_v3',
    fileName: 'sde-resume-v3.pdf',
    targetRole: 'Software Development Engineer in Test',
    version: 'v3',
    skillsFocus: 'TypeScript, React, CI/CD, performance testing',
    notes: 'Use for hands-on automation engineering roles.',
    preferred: false,
    createdAt: now,
    updatedAt: now,
    demo: true,
  }

  const resumes: Resume[] = [resumeQa, resumeSde]

  const companies: Company[] = [
    {
      id: 'demo-company-acme',
      name: 'Acme Cloud',
      website: 'https://example.com/acme',
      industry: 'Cloud infrastructure',
      location: 'Bengaluru, India',
      notes: 'Referred by Priya from the QA guild.',
      research: 'Series C, ~600 employees, strong automation culture.',
      createdAt: now,
      demo: true,
    },
    {
      id: 'demo-company-northwind',
      name: 'Northwind Labs',
      industry: 'Healthcare SaaS',
      location: 'Pune, India',
      notes: 'Hybrid — 3 days in office.',
      createdAt: now,
      demo: true,
    },
    {
      id: 'demo-company-vertex',
      name: 'Vertex Systems',
      industry: 'Fintech',
      location: 'Remote (India)',
      createdAt: now,
      demo: true,
    },
    {
      id: 'demo-company-lumen',
      name: 'Lumen Analytics',
      industry: 'Data platforms',
      location: 'Remote',
      createdAt: now,
      demo: true,
    },
  ]

  const jobs: Job[] = [
    {
      id: 'demo-job-1',
      companyName: 'Acme Cloud',
      jobTitle: 'Senior SDET',
      status: 'interview',
      priority: 'high',
      createdAt: now,
      updatedAt: now,
      order: 1,
      jobUrl: 'https://www.linkedin.com/jobs/',
      location: 'Bengaluru, India',
      workMode: 'remote',
      employmentType: 'full_time',
      salaryMin: 2800000,
      salaryMax: 3500000,
      salaryCurrency: '₹',
      salaryPeriod: 'year',
      dateApplied: daysAgo(12),
      resumeId: resumeQa.id,
      resumeName: resumeQa.name,
      jobSource: 'LinkedIn',
      recruiterName: 'Priya Nair',
      recruiterEmail: 'priya.nair@example.com',
      tags: ['playwright', 'api'],
      jobDescription:
        'Own end-to-end automation for the cloud control plane. Playwright, TypeScript, and CI at scale.',
      notes: 'Recruiter said the team is growing fast.',
      noteEntries: [
        {
          id: 'demo-note-1',
          text: 'Recruiter screen went well. Technical round scheduled.',
          createdAt: now,
        },
      ],
      followUpStatus: 'pending',
      followUpDate: daysAhead(2),
      demo: true,
    } as Job,
    {
      id: 'demo-job-2',
      companyName: 'Northwind Labs',
      jobTitle: 'QA Automation Engineer',
      status: 'applied',
      priority: 'high',
      createdAt: now,
      updatedAt: now,
      order: 1,
      location: 'Pune, India',
      workMode: 'hybrid',
      employmentType: 'full_time',
      salaryMin: 1800000,
      salaryMax: 2400000,
      salaryCurrency: '₹',
      salaryPeriod: 'year',
      dateApplied: daysAgo(6),
      resumeId: resumeQa.id,
      resumeName: resumeQa.name,
      jobSource: 'Referral',
      referralName: 'Arjun Mehta',
      tags: ['healthcare', 'selenium'],
      followUpDate: daysAgo(0),
      followUpStatus: 'pending',
      demo: true,
    },
    {
      id: 'demo-job-3',
      companyName: 'Vertex Systems',
      jobTitle: 'SDET II',
      status: 'follow_up',
      priority: 'medium',
      createdAt: now,
      updatedAt: now,
      order: 1,
      location: 'Remote',
      workMode: 'remote',
      employmentType: 'full_time',
      salaryMin: 2200000,
      salaryMax: 2800000,
      salaryCurrency: '₹',
      salaryPeriod: 'year',
      dateApplied: daysAgo(18),
      resumeId: resumeSde.id,
      resumeName: resumeSde.name,
      jobSource: 'Naukri',
      followUpDate: daysAgo(1),
      followUpStatus: 'pending',
      notes: 'No response after the take-home. Send a polite follow-up.',
      demo: true,
    },
    {
      id: 'demo-job-4',
      companyName: 'Brightline',
      jobTitle: 'Staff QA Engineer',
      status: 'wishlist',
      priority: 'medium',
      createdAt: now,
      updatedAt: now,
      order: 1,
      location: 'Remote',
      workMode: 'remote',
      employmentType: 'full_time',
      resumeId: resumeQa.id,
      resumeName: resumeQa.name,
      jobSource: 'Wellfound',
      tags: ['leadership'],
      demo: true,
    },
    {
      id: 'demo-job-5',
      companyName: 'Lumen Analytics',
      jobTitle: 'Automation Lead',
      status: 'offer',
      priority: 'high',
      createdAt: now,
      updatedAt: now,
      order: 1,
      location: 'Remote',
      workMode: 'remote',
      employmentType: 'full_time',
      salaryMin: 3200000,
      salaryMax: 3800000,
      salaryCurrency: '₹',
      salaryPeriod: 'year',
      dateApplied: daysAgo(30),
      resumeId: resumeQa.id,
      resumeName: resumeQa.name,
      jobSource: 'LinkedIn',
      followUpStatus: 'completed',
      demo: true,
    },
    {
      id: 'demo-job-6',
      companyName: 'Orbit Retail',
      jobTitle: 'Senior QA Engineer',
      status: 'rejected',
      priority: 'low',
      createdAt: now,
      updatedAt: now,
      order: 1,
      location: 'Gurugram, India',
      workMode: 'onsite',
      employmentType: 'full_time',
      dateApplied: daysAgo(40),
      resumeId: resumeSde.id,
      resumeName: resumeSde.name,
      jobSource: 'Company website',
      notes: 'Rejected after the first round. Ask for feedback.',
      demo: true,
    },
    {
      id: 'demo-job-7',
      companyName: 'Acme Cloud',
      jobTitle: 'SDET — Data Platform',
      status: 'applied',
      priority: 'medium',
      createdAt: now,
      updatedAt: now,
      order: 2,
      location: 'Bengaluru, India',
      workMode: 'hybrid',
      employmentType: 'contract',
      salaryMin: 150000,
      salaryMax: 200000,
      salaryCurrency: '₹',
      salaryPeriod: 'month',
      dateApplied: daysAgo(3),
      resumeId: resumeSde.id,
      resumeName: resumeSde.name,
      jobSource: 'Recruiter',
      demo: true,
    },
  ]

  const followups: FollowUp[] = [
    {
      id: 'demo-followup-1',
      jobId: 'demo-job-3',
      company: 'Vertex Systems',
      role: 'SDET II',
      date: daysAgo(1),
      type: 'email',
      notes: 'Ask for an update after the take-home submission.',
      status: 'pending',
      createdAt: now,
      demo: true,
    },
    {
      id: 'demo-followup-2',
      jobId: 'demo-job-2',
      company: 'Northwind Labs',
      role: 'QA Automation Engineer',
      date: daysAgo(0),
      type: 'linkedin',
      notes: 'Thank Arjun for the referral and ask about next steps.',
      status: 'pending',
      createdAt: now,
      demo: true,
    },
    {
      id: 'demo-followup-3',
      jobId: 'demo-job-5',
      company: 'Lumen Analytics',
      role: 'Automation Lead',
      date: daysAgo(5),
      type: 'call',
      notes: 'Discussed offer timeline with the hiring manager.',
      status: 'completed',
      createdAt: now,
      completedAt: now,
      demo: true,
    },
  ]

  const interviews: Interview[] = [
    {
      id: 'demo-interview-1',
      jobId: 'demo-job-1',
      round: 'Round 2 — Technical',
      type: 'technical',
      dateTime: at(daysAhead(3), 11, 0),
      timezone: 'Asia/Kolkata',
      interviewer: 'Rahul Sethi',
      meetingLink: 'https://meet.example.com/acme-technical',
      duration: 60,
      status: 'scheduled',
      prepNotes: 'Review Playwright fixtures and API mocking.',
      topics: 'Automation architecture, flaky tests, CI pipelines',
      createdAt: now,
      updatedAt: now,
      demo: true,
    },
    {
      id: 'demo-interview-2',
      jobId: 'demo-job-5',
      round: 'Final — Leadership',
      type: 'final',
      dateTime: at(daysAgo(9), 16, 30),
      timezone: 'Asia/Kolkata',
      interviewer: 'Meera Iyer',
      duration: 45,
      status: 'completed',
      feedback: 'Discussed scaling the automation team and stakeholder management.',
      result: 'Offer extended',
      createdAt: now,
      updatedAt: now,
      demo: true,
    },
  ]

  const activities: ActivityEntry[] = [
    {
      id: 'demo-activity-1',
      type: 'job_created',
      message: 'Saved Brightline — Staff QA Engineer',
      at: now,
      jobId: 'demo-job-4',
      demo: true,
    },
    {
      id: 'demo-activity-2',
      type: 'interview_added',
      message: 'Scheduled Round 2 — Technical with Acme Cloud',
      at: now,
      jobId: 'demo-job-1',
      demo: true,
    },
    {
      id: 'demo-activity-3',
      type: 'follow_up_scheduled',
      message: 'Follow-up scheduled for Northwind Labs',
      at: now,
      jobId: 'demo-job-2',
      demo: true,
    },
    {
      id: 'demo-activity-4',
      type: 'offer_received',
      message: 'Offer received from Lumen Analytics',
      at: now,
      jobId: 'demo-job-5',
      demo: true,
    },
    {
      id: 'demo-activity-5',
      type: 'job_rejected',
      message: 'Orbit Retail — Senior QA Engineer was rejected',
      at: now,
      jobId: 'demo-job-6',
      demo: true,
    },
  ]

  return { jobs, followups, interviews, companies, resumes, activities }
}

/** Kept for deterministic ids when generating additional demo records. */
export const demoId = (prefix: string): string => `demo-${prefix}-${uid().slice(0, 8)}`
