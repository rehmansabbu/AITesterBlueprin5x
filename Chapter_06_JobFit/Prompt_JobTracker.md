# Build a Premium Job Search Command Center – Local-First Job Tracker

## 1. Project Objective

Build a modern, premium, highly usable Job Search Management application that helps users manage their entire job search lifecycle — from discovering and saving jobs to applying, following up, managing interviews, tracking offers, and analyzing job search performance.

This must be a fully functional application, not just a static UI mockup.

The application should feel like a combination of:
- Linear – clean and premium UI
- Trello – visual Kanban workflow
- Notion – organized information
- A lightweight CRM – activity tracking, reminders, and follow-ups

The product should be designed for individual job seekers, including experienced professionals, remote job seekers, and people applying to multiple companies simultaneously.

Product name: **CareerFlow – Job Search Command Center**

The product should be modern, professional, visually attractive, easy to navigate, and extremely simple to use.

---

## 2. Technical Stack & Architecture

Use:

- React 18+
- Vite
- TypeScript
- Tailwind CSS
- IndexedDB for local persistence
- `idb` library for IndexedDB operations
- `@dnd-kit/core` and `@dnd-kit/sortable` for drag-and-drop
- Lucide icons
- Recharts for analytics
- React Router for navigation if needed

### Architecture requirements

- Local-first application
- No backend
- No authentication
- No external API calls
- All user data must remain in the browser
- Persist all data using IndexedDB
- Avoid using localStorage as the primary database
- Use reusable components and a maintainable project structure
- Use TypeScript types for all data models
- Separate UI, database, hooks, utility functions, and business logic
- Use proper loading, empty, success, error, and confirmation states
- Ensure CRUD operations are fully functional
- The application must work offline after initial loading

Do not create a frontend-only prototype with nonfunctional buttons.

---

## 3. Design System & Visual Direction

Create a premium SaaS interface that feels polished, modern, minimal, and professional.

### Visual style

- Modern productivity SaaS dashboard
- Clean and minimal layout
- Soft neutral background
- White or slightly tinted cards
- Subtle borders
- Rounded corners, approximately 10–14px
- Soft shadows used sparingly
- Excellent spacing and typography
- Avoid excessive gradients
- Avoid overly bright colors
- Avoid clutter
- Avoid oversized empty spaces
- Use consistent spacing and component sizing
- Use subtle animations and transitions

### Color system

Use a refined palette:

- Primary: Indigo or Blue
- Wishlist: Neutral gray
- Applied: Blue
- Follow-up: Amber
- Interview: Violet
- Offer: Green
- Rejected: Rose/Red

Use color for status, priority, important actions, and visual feedback — not as decoration everywhere.

### Typography

Use a professional readable font such as Inter.

Typography hierarchy:

- Page title
- Section headings
- Card titles
- Supporting information
- Metadata
- Small labels

Ensure readability on different screen sizes.

### Themes

Support:

- Light mode
- Dark mode
- System preference

Persist theme preference.

---

## 4. Main Application Layout

Create a responsive application layout with:

### Left sidebar

- CareerFlow logo
- Dashboard
- Applications
- Interviews
- Follow-ups
- Companies
- Analytics
- Resume Library
- Settings

At the bottom:

- User workspace label: My Job Search
- Theme switcher
- Data backup shortcut

The sidebar should:

- Be collapsible
- Show active navigation clearly
- Use icons and labels
- Have tooltips when collapsed
- Work properly on tablets and smaller screens

### Top navigation

Include:

- Global search
- Quick Add Job button
- Notifications/reminder indicator
- Theme toggle if appropriate
- Import/Export access

Keep the header compact and uncluttered.

---

## 5. Dashboard

The dashboard must be the default landing page.

Its purpose is to give users an instant overview of their job search.

### Summary cards

Display:

- Total Jobs Tracked
- Applications Submitted
- Interviews
- Follow-ups Due
- Offers Received

Each card should display:

- Count
- Clear label
- Subtle icon
- Optional trend or contextual information

Do not fabricate trends or comparisons when there is insufficient historical data.

### Dashboard sections

#### A. Job Search Activity

Display a chart showing application activity by week or month.

Allow switching between weekly and monthly views.

#### B. Application Funnel

Show the number of jobs in each status:

Wishlist → Applied → Follow-up → Interview → Offer / Rejected

#### C. Upcoming Actions

Display:

- Follow-ups due today
- Overdue follow-ups
- Upcoming interviews
- Recruiter callbacks
- Important deadlines

Each item should have a quick action.

#### D. Recent Activity

Show the latest activity:

- Job added
- Application submitted
- Status changed
- Follow-up completed
- Interview scheduled
- Offer received

#### E. Priority Applications

Show a compact list of high-priority opportunities that need attention.

### Dashboard behavior

- Clicking a metric should navigate to the relevant filtered page.
- Clicking a job should open its detail panel.
- Clicking an upcoming action should open its relevant job or task.
- The dashboard must adapt gracefully when there is no data.

---

## 6. Applications Module

Create a dedicated Applications page.

Support two views:

1. Kanban Board
2. Table/List View

Allow switching between these views.

### Kanban stages

Create six columns:

1. Wishlist
2. Applied
3. Follow-up
4. Interview
5. Offer
6. Rejected

Each column should:

- Display status name
- Display job count
- Have a unique subtle status color
- Support independent scrolling
- Support drag-and-drop
- Include a quick Add action
- Show a useful empty state
- Support compact and readable cards

### Kanban card

Display:

- Company logo or company initials
- Company name
- Job title
- Location
- Work mode
- Salary range when available
- Status
- Priority
- Date applied
- Days since application
- Resume name
- Follow-up date when applicable
- Job posting link icon

### Card interactions

- Click card to open job details
- Edit job
- Change status
- Schedule follow-up
- Open job posting
- Delete job with confirmation
- Drag card between columns
- Drag and reorder cards within a column

Drag-and-drop must update the database immediately.

Include keyboard-accessible alternatives to drag-and-drop for changing status.

### List view

Create a clean table with:

- Company
- Role
- Status
- Location
- Salary
- Date applied
- Priority
- Resume
- Follow-up date
- Actions

Support sorting by:

- Date added
- Date applied
- Company name
- Job title
- Priority
- Status

---

## 7. Job Application Data Model

Each job record must support the following fields:

### Required

- `id`
- `companyName`
- `jobTitle`
- `status`
- `createdAt`
- `updatedAt`

### Optional

- `jobUrl`
- `companyWebsite`
- `companyLogo`
- `location`
- `workMode` – Remote, Hybrid, Onsite
- `employmentType` – Full-time, Part-time, Contract, Freelance
- `salaryMin`
- `salaryMax`
- `salaryCurrency`
- `salaryPeriod`
- `dateApplied`
- `resumeId`
- `resumeName`
- `jobSource`
- `recruiterName`
- `recruiterEmail`
- `recruiterPhone`
- `referralName`
- `priority` – Low, Medium, High
- `followUpDate`
- `followUpStatus`
- `jobDescription`
- `notes`
- `tags`
- `interviewIds`
- `activityHistory`

### Status enum

- `wishlist`
- `applied`
- `follow_up`
- `interview`
- `offer`
- `rejected`

### Priority enum

- `low`
- `medium`
- `high`

Use proper date handling and display dates in the user's local timezone.

---

## 8. Add / Edit Job Experience

Create a modern Add Job experience using a modal or slide-over panel.

Do not overwhelm the user with a long form.

### Basic fields

- Company Name – required
- Job Title – required
- Job URL
- Location
- Work Mode
- Employment Type

### Application fields

- Status
- Date Applied
- Resume Used
- Job Source
- Salary Range
- Priority

### Contact fields

- Recruiter Name
- Recruiter Email
- Recruiter Phone
- Referral Contact

### Follow-up fields

- Follow-up Date
- Follow-up Notes

### Additional details

- Job Description
- Personal Notes
- Tags

### UX rules

- Show only essential fields initially.
- Put optional fields inside expandable sections.
- Auto-populate creation date.
- Allow users to save jobs to Wishlist without an applied date.
- Validate required fields.
- Show validation errors next to the field.
- Prevent duplicate accidental submissions.
- Support editing existing jobs.
- Provide Save and Cancel actions.
- Provide Save & Schedule Follow-up when appropriate.
- Show success toast after saving.
- Close the modal only after successful save.
- Never lose entered information when validation fails.

---

## 9. Job Detail Panel

When a user opens a job, show a detailed job workspace.

### Header

- Company name
- Job title
- Status
- Priority
- Edit button
- Delete button
- Job posting link

### Information sections

#### Job Information

- Company
- Role
- Location
- Work mode
- Employment type
- Salary range
- Source
- Job description

#### Application Information

- Status
- Date added
- Date applied
- Resume used
- Recruiter information
- Referral information

#### Follow-up Information

- Follow-up date
- Follow-up status
- Follow-up notes
- Complete or reschedule action

#### Interview Information

- Interview rounds
- Scheduled dates
- Interview feedback
- Preparation notes

#### Notes

Allow users to add multiple timestamped notes.

#### Activity Timeline

Automatically record:

- Job created
- Status changed
- Application submitted
- Follow-up scheduled
- Follow-up completed
- Interview added
- Offer received
- Job rejected

Timeline entries should be chronological and easy to read.

---

## 10. Follow-up Management

Create a dedicated Follow-ups page.

### Sections

- Overdue
- Due Today
- Upcoming
- Completed

### Follow-up record

Each follow-up must include:

- Job ID
- Company
- Role
- Follow-up date
- Follow-up type
- Notes
- Status
- Created date
- Completed date

### Follow-up actions

- Mark Complete
- Reschedule
- Edit
- Open Job
- Delete

### Follow-up behavior

- Highlight overdue items clearly.
- Use subtle visual urgency.
- Display dates in a friendly format.
- Provide quick rescheduling.
- Prevent completed follow-ups from appearing as overdue.
- Allow users to manually schedule reminders.
- Support multiple follow-ups per job.

Do not depend on browser notifications unless permission is explicitly requested.

---

## 11. Interview Management

Create a separate Interviews page.

### Interview details

- Company
- Job title
- Interview round
- Interview type
- Date and time
- Timezone
- Interviewer
- Meeting link
- Duration
- Status
- Preparation notes
- Topics to study
- Questions asked
- Feedback
- Result
- Next-round date

### Interview types

- HR Screening
- Recruiter Call
- Technical Interview
- Coding Interview
- Automation Interview
- Managerial Interview
- Client Interview
- Final Interview
- Other

### Interview statuses

- Scheduled
- Completed
- Rescheduled
- Cancelled

### Interview experience

Create:

- Upcoming interview cards
- Calendar view
- Interview preparation checklist
- Interview history
- Feedback notes
- Next-round tracking

Allow multiple interviews per job.

---

## 12. Companies Module

Create a lightweight company CRM.

Each company record can contain:

- Company name
- Website
- Industry
- Location
- Company notes
- Saved jobs
- Recruiter contacts
- Company research
- Glassdoor/LinkedIn/company links entered by the user

Display the number of tracked applications associated with each company.

Allow users to view all jobs for a company.

Prevent unnecessary duplication of company records where possible.

---

## 13. Resume Library

Create a dedicated Resume Library.

Users can manage multiple resume versions.

### Resume fields

- Resume ID
- Resume name
- File name
- Target role
- Version
- Skills focus
- Notes
- Created date
- Last updated date

### Features

- Add resume version
- Edit resume details
- Delete resume
- View applications using a resume
- Select a resume when adding an application
- Mark a resume as preferred

Resume names should be reusable across applications.

If file storage is implemented, store files locally using IndexedDB and clearly communicate browser storage limitations.

---

## 14. Analytics

Create a dedicated Analytics page.

### KPI metrics

- Total applications
- Applications this month
- Interviews
- Offers
- Rejections
- Follow-ups completed
- Response rate
- Interview conversion rate
- Offer conversion rate

### Charts

1. Applications over time
2. Application status funnel
3. Applications by job source
4. Applications by job role
5. Interview conversion
6. Application outcome distribution

### Analytics rules

- Calculate metrics from real user data.
- Never hardcode dashboard numbers.
- Clearly define how percentages are calculated.
- Handle empty and insufficient data states.
- Charts must be responsive.
- Keep charts clean and readable.

---

## 15. Search, Filters & Sorting

Implement global search.

Search across:

- Company
- Job title
- Location
- Recruiter
- Tags
- Notes

### Filters

- Status
- Priority
- Work mode
- Employment type
- Job source
- Resume used
- Date applied
- Follow-up due

### Sorting

- Newest first
- Oldest first
- Company A–Z
- Company Z–A
- Highest priority
- Recently updated

Allow filters to be combined.

Include Clear Filters.

---

## 16. Notifications & Reminders

Create an in-app notification center.

Notifications should be based on real local data.

Examples:

- Follow-up due today
- Follow-up overdue
- Interview tomorrow
- Interview scheduled
- Upcoming deadline

Features:

- Notification badge
- Mark as read
- Mark all as read
- Open relevant job
- Dismiss notifications

Do not generate fake notifications.

---

## 17. Import & Export

### Export

Allow the user to export:

- All jobs
- Interviews
- Follow-ups
- Companies
- Resumes
- Notes
- Application activity
- Settings/preferences

Use a structured JSON backup.

Include a schema version and export timestamp.

Provide an option to export CSV for job applications.

### Import

Allow importing previously exported JSON files.

Validate:

- JSON format
- Required fields
- Schema version
- Data integrity
- Duplicate IDs

Show a preview of the import.

Provide options:

- Merge with existing data
- Replace existing data

Require confirmation before replacing data.

Never overwrite user data silently.

---

## 18. Database & Persistence

Use IndexedDB through `idb`.

Create separate object stores as appropriate:

- Jobs
- Interviews
- Follow-ups
- Companies
- Resumes
- Activity logs
- Notifications
- Preferences

### Persistence rules

- Save changes immediately.
- Use async database operations.
- Ensure database schema migrations are supported.
- Handle database errors gracefully.
- Preserve user data during application upgrades.
- Do not silently reset the database.
- Use transactions for operations involving multiple records.
- Avoid storing duplicate data unnecessarily.
- Maintain relationships between jobs, interviews, companies, and follow-ups.

All data must persist after:

- Page refresh
- Browser restart
- Closing and reopening the application

---

## 19. Responsive Design

Desktop:

- Persistent collapsible sidebar
- Dashboard overview
- Multi-column Kanban board
- Table/list view
- Detail side panel

Tablet:

- Collapsible sidebar
- Horizontally scrollable Kanban
- Responsive cards
- Compact toolbar

Mobile:

- Bottom navigation or compact navigation
- One-column layouts
- Kanban columns accessible via horizontal scrolling or status tabs
- Full-screen forms
- Touch-friendly controls
- No horizontal overflow from the main layout

Ensure the app is usable at common screen widths.

---

## 20. Accessibility & Usability

Implement:

- Keyboard navigation
- Visible focus states
- Accessible form labels
- Appropriate contrast
- ARIA labels where necessary
- Keyboard-accessible status changes
- Accessible drag-and-drop alternatives
- Clear confirmation dialogs
- Touch-friendly targets

Do not rely on color alone to communicate statuses.

---

## 21. Empty States & Onboarding

The application must look polished even when the user has zero jobs.

Do not display large empty, lifeless columns.

### Dashboard empty state

Display:

- Welcome message
- Short explanation
- Add your first job button
- Import existing jobs option
- Simple three-step guide

Example:

"Your next opportunity starts here."

1. Save a job you are interested in.
2. Track your application and interviews.
3. Stay on top of follow-ups and opportunities.

### Kanban empty states

Use compact empty states inside columns.

Example:

"No applications here yet."

Provide a contextual Add Job button.

Avoid excessive illustrations and wasted screen space.

---

## 22. Functional Requirements

Every button and interaction must work.

Implement:

- Add job
- Edit job
- Delete job
- Search
- Filters
- Sorting
- Kanban drag-and-drop
- Manual status changes
- Reordering
- Follow-up creation
- Follow-up completion
- Follow-up rescheduling
- Interview creation
- Interview editing
- Interview deletion
- Interview status updates
- Company management
- Resume management
- Dashboard metrics
- Analytics
- Notifications
- Dark/light theme
- Import
- Export
- Persistence

Use proper:

- Loading states
- Success messages
- Error handling
- Empty states
- Confirmation dialogs

Do not leave buttons with placeholder functionality.

---

## 23. Performance & Code Quality

- Use reusable React components.
- Avoid unnecessarily large components.
- Avoid duplicated business logic.
- Use proper TypeScript types.
- Optimize rendering where needed.
- Keep database operations isolated.
- Use clear folder structure.
- Avoid unnecessary dependencies.
- Use stable IDs.
- Avoid console errors.
- Ensure responsive performance.
- Implement basic error boundaries.

Suggested structure:

src/
  components/
    layout/
    dashboard/
    applications/
    jobs/
    interviews/
    followups/
    analytics/
    resumes/
    companies/
    common/
  pages/
  hooks/
  services/
    db/
    import-export/
  utils/
  types/
  styles/

---

## 24. Final Quality Expectations

The finished application should:

- Look like a premium SaaS product
- Be visually attractive and consistent
- Be easy for a first-time user
- Have a clear navigation system
- Make the job search process easier
- Be faster to use than a spreadsheet
- Provide useful job-search insights
- Support a complete job-search workflow
- Work without a backend
- Persist all data locally
- Be responsive
- Have no broken interactions
- Have no fake data presented as actual user information

Seed demo data only if explicitly enabled.

If demo data is provided, include a clearly visible option to remove demo data without affecting actual user records.

---

## 25. Development Instructions

Build the application incrementally.

### Phase 1
- Setup project
- Design system
- Sidebar
- Navigation
- Database

### Phase 2
- Job CRUD
- Kanban
- List view
- Job details

### Phase 3
- Dashboard
- Follow-ups
- Interviews

### Phase 4
- Companies
- Resume library
- Analytics

### Phase 5
- Search
- Filters
- Notifications
- Import/export
- Theme

### Phase 6
- Responsive design
- Accessibility
- Validation
- Error handling
- Performance optimization

Before finishing:

1. Verify all buttons work.
2. Verify IndexedDB persistence.
3. Verify refresh does not lose data.
4. Verify drag-and-drop updates status.
5. Verify import/export.
6. Verify filters and search.
7. Verify dark and light mode.
8. Verify no console errors.
9. Verify responsive layout.
10. Ensure no mock functionality remains.

Do not stop after creating the UI.

Build the complete working application with a premium design and practical usability.