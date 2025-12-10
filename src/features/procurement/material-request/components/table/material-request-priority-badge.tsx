import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import {
  getPriorityBadgeClass,
  MATERIAL_REQUEST_PRIORITIES,
} from '../../constant'

interface MaterialRequestPriorityBadgeProps {
  priority: string
  className?: string
}

export function MaterialRequestPriorityBadge({
  priority,
  className,
}: MaterialRequestPriorityBadgeProps) {
  const priorityData = MATERIAL_REQUEST_PRIORITIES.find(
    (p) => p.value === priority
  )
  const Icon = priorityData?.icon

  return (
    <Badge
      variant='outline'
      className={cn('gap-1.5', getPriorityBadgeClass(priority), className)}
    >
      {Icon && <Icon size={14} />}
      {priorityData?.label || priority}
    </Badge>
  )
}
