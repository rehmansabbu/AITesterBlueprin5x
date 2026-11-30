import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import type { Job, Status } from '../../types'
import { STATUSES, type StatusConfig } from '../../utils/constants'
import { cn } from '../../utils/format'
import { useData } from '../../context/DataContext'
import JobCard, { JobCardPreview } from './JobCard'

interface KanbanBoardProps {
  jobs: Job[]
  onOpen: (job: Job) => void
  onEdit: (job: Job) => void
  onAdd: (status: Status) => void
}

function KanbanColumn({
  status,
  jobs,
  onOpen,
  onEdit,
  onAdd,
}: {
  status: StatusConfig
  jobs: Job[]
  onOpen: (job: Job) => void
  onEdit: (job: Job) => void
  onAdd: (status: Status) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `column:${status.value}` })

  return (
    <section className="flex h-full min-w-[270px] flex-col rounded-xl border border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/50">
      <header className="flex items-center gap-2 px-3 py-2.5">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: status.hex }} />
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          {status.label}
        </h2>
        <span className="rounded-full bg-slate-200 px-1.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          {jobs.length}
        </span>
        <button
          type="button"
          className="ml-auto icon-btn h-6 w-6"
          onClick={() => onAdd(status.value)}
          aria-label={`Add job to ${status.label}`}
        >
          <Plus size={14} />
        </button>
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          'min-h-[100px] flex-1 space-y-2 overflow-y-auto px-2 pb-2 transition-colors',
          isOver && 'bg-indigo-50/70 dark:bg-indigo-500/10',
        )}
      >
        <SortableContext items={jobs.map((job) => job.id)} strategy={verticalListSortingStrategy}>
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onOpen={onOpen} onEdit={onEdit} />
          ))}
        </SortableContext>
        {jobs.length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center dark:border-slate-700">
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              No applications here yet.
            </p>
            <button
              type="button"
              className="mt-1.5 text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              onClick={() => onAdd(status.value)}
            >
              Add a job
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default function KanbanBoard({ jobs, onOpen, onEdit, onAdd }: KanbanBoardProps) {
  const { jobs: allJobs, reorderJobs } = useData()
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const columnJobs = (status: Status) =>
    allJobs.filter((job) => job.status === status).sort((a, b) => a.order - b.order)

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id))
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null)
    const { active, over } = event
    if (!over) return

    const activeJob = allJobs.find((job) => job.id === active.id)
    if (!activeJob) return

    const overId = String(over.id)
    let targetStatus: Status
    let targetIndex: number
    let targetList: Job[]

    if (overId.startsWith('column:')) {
      targetStatus = overId.slice('column:'.length) as Status
      targetList = columnJobs(targetStatus).filter((job) => job.id !== activeJob.id)
      targetIndex = targetList.length
    } else {
      const overJob = allJobs.find((job) => job.id === overId)
      if (!overJob) return
      targetStatus = overJob.status
      targetList = columnJobs(targetStatus).filter((job) => job.id !== activeJob.id)
      const index = targetList.findIndex((job) => job.id === overJob.id)
      targetIndex = index >= 0 ? index : targetList.length
    }

    targetList.splice(targetIndex, 0, activeJob)
    const updates = targetList.map((job, index) => ({
      id: job.id,
      status: targetStatus,
      order: index,
    }))

    if (targetStatus !== activeJob.status) {
      const sourceList = columnJobs(activeJob.status).filter((job) => job.id !== activeJob.id)
      sourceList.forEach((job, index) =>
        updates.push({ id: job.id, status: activeJob.status, order: index }),
      )
    }

    void reorderJobs(updates)
  }

  const activeJob = allJobs.find((job) => job.id === activeId)

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full min-h-0 gap-3 overflow-x-auto pb-2">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status.value}
            status={status}
            jobs={jobs.filter((job) => job.status === status.value).sort((a, b) => a.order - b.order)}
            onOpen={onOpen}
            onEdit={onEdit}
            onAdd={onAdd}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeJob && <JobCardPreview job={activeJob} />}
      </DragOverlay>
    </DndContext>
  )
}
