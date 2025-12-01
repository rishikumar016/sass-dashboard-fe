import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { getStatusBadgeClass } from '../data/constants'

interface MaterialRequestStatusBadgeProps {
  status: string
  className?: string
}

export function MaterialRequestStatusBadge({
  status,
  className,
}: MaterialRequestStatusBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn('gap-1.5', getStatusBadgeClass(status), className)}
    >
      {status.replace('_', ' ')}
    </Badge>
  )
}
