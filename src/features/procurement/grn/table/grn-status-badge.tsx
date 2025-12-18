import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import { getStatusBadgeClass } from '../constant'

interface GrnStatusBadgeProps {
  status?: string
  className?: string
}

export function GrnStatusBadge({ status, className }: GrnStatusBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn('gap-1.5', getStatusBadgeClass(status ?? ''), className)}
    >
      {status?.replace(/_/g, ' ')}
    </Badge>
  )
}
