import type { Priority, Status } from '../../types'
import { PRIORITY_MAP, STATUS_MAP } from '../../utils/constants'
import { cn } from '../../utils/format'

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const config = STATUS_MAP[status]
  return (
    <span className={cn('badge', config.badge, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  )
}

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const config = PRIORITY_MAP[priority]
  return (
    <span className={cn('badge', config.badge, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  )
}
