import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import { getStatusBadgeClass } from '../constant'

interface QuotationStatusBadgeProps {
  status: string
  className?: string
}

export function QuotationStatusBadge({
  status,
  className,
}: QuotationStatusBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn('gap-1.5', getStatusBadgeClass(status), className)}
    >
      {status.replace('_', ' ')}
    </Badge>
  )
}
