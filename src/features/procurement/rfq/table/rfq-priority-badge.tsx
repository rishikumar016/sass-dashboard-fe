import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { getPriorityBadgeClass, RFQ_PRIORITIES } from '../constant'

interface RfqPriorityBadgeProps {
  priority: string
  className?: string
}

export function RfqPriorityBadge({
  priority,
  className,
}: RfqPriorityBadgeProps) {
  const priorityData = RFQ_PRIORITIES.find(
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
