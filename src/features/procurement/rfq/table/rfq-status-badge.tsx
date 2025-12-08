import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { getStatusBadgeClass } from '../constant'

interface RfqStatusBadgeProps {
  status: string
  className?: string
}

export function RfqStatusBadge({
  status,
  className,
}: RfqStatusBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn('gap-1.5', getStatusBadgeClass(status), className)}
    >
      {status.replace('_', ' ')}
    </Badge>
  )
}
