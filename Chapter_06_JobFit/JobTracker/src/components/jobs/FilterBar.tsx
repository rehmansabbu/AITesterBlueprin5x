import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { Resume } from '../../types'
import { EMPLOYMENT_TYPES, PRIORITIES, STATUSES, WORK_MODES } from '../../utils/constants'
import { hasActiveFilters, type JobFilters, type JobSort } from '../../utils/jobQuery'
import { cn } from '../../utils/format'
import { Input, Select } from '../ui/fields'

interface FilterBarProps {
  filters: JobFilters
  onChange: (key: keyof JobFilters, value: string) => void
  onClear: () => void
  sort: JobSort
  onSortChange: (sort: JobSort) => void
  resumes: Resume[]
  sources: string[]
}

const SORT_OPTIONS: { value: JobSort; label: string }[] = [
  { value: 'newest', label: 'Newest added' },
  { value: 'oldest', label: 'Oldest added' },
  { value: 'applied_desc', label: 'Date applied (newest)' },
  { value: 'applied_asc', label: 'Date applied (oldest)' },
  { value: 'company_asc', label: 'Company A–Z' },
  { value: 'company_desc', label: 'Company Z–A' },
  { value: 'priority', label: 'Highest priority' },
  { value: 'status', label: 'Status' },
]

export default function FilterBar({
  filters,
  onChange,
  onClear,
  sort,
  onSortChange,
  resumes,
  sources,
}: FilterBarProps) {
  const active = hasActiveFilters(filters)
  const selectClass = 'min-w-[130px] flex-1'

  return (
    <div className="card p-3">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <Input
            className="pl-9"
            value={filters.q}
            onChange={(event) => onChange('q', event.target.value)}
            placeholder="Search company, role, location, recruiter, tags, notes"
            aria-label="Search applications"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            className={selectClass}
            value={filters.status}
            onChange={(event) => onChange('status', event.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </Select>
          <Select
            className={selectClass}
            value={filters.priority}
            onChange={(event) => onChange('priority', event.target.value)}
            aria-label="Filter by priority"
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </Select>
          <Select
            className={selectClass}
            value={filters.workMode}
            onChange={(event) => onChange('workMode', event.target.value)}
            aria-label="Filter by work mode"
          >
            <option value="">Any mode</option>
            {WORK_MODES.map((mode) => (
              <option key={mode.value} value={mode.value}>
                {mode.label}
              </option>
            ))}
          </Select>
          <Select
            className={selectClass}
            value={filters.employmentType}
            onChange={(event) => onChange('employmentType', event.target.value)}
            aria-label="Filter by employment type"
          >
            <option value="">Any type</option>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </Select>
          <Select
            className={selectClass}
            value={filters.source}
            onChange={(event) => onChange('source', event.target.value)}
            aria-label="Filter by job source"
          >
            <option value="">Any source</option>
            {sources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </Select>
          <Select
            className={selectClass}
            value={filters.resume}
            onChange={(event) => onChange('resume', event.target.value)}
            aria-label="Filter by resume"
          >
            <option value="">Any resume</option>
            {resumes.map((resume) => (
              <option key={resume.id} value={resume.id}>
                {resume.name}
              </option>
            ))}
          </Select>
          <Select
            className={selectClass}
            value={filters.followUp}
            onChange={(event) => onChange('followUp', event.target.value)}
            aria-label="Filter by follow-up"
          >
            <option value="">Any follow-up</option>
            <option value="overdue">Follow-up overdue</option>
            <option value="today">Follow-up due today</option>
            <option value="week">Follow-up next 7 days</option>
            <option value="none">No follow-up set</option>
          </Select>
          <Select
            className={selectClass}
            value={filters.applied}
            onChange={(event) => onChange('applied', event.target.value)}
            aria-label="Filter by date applied"
          >
            <option value="">Any date</option>
            <option value="last7">Applied last 7 days</option>
            <option value="last30">Applied last 30 days</option>
            <option value="last90">Applied last 90 days</option>
            <option value="older">Applied over 90 days ago</option>
          </Select>
          <Select
            className={cn(selectClass, 'min-w-[170px]')}
            value={sort}
            onChange={(event) => onSortChange(event.target.value as JobSort)}
            aria-label="Sort applications"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <button
            type="button"
            className={cn('btn-secondary shrink-0', !active && 'opacity-60')}
            onClick={onClear}
            disabled={!active}
          >
            {active ? <X size={14} /> : <SlidersHorizontal size={14} />}
            Clear
          </button>
        </div>
      </div>
    </div>
  )
}
