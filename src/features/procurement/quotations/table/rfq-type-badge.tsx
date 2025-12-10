import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import { getTypeBadgeClass } from '../constant'

interface RfqTypeBadgeProps {
  type: string
  className?: string
}

export function RfqTypeBadge({ type, className }: RfqTypeBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn('gap-1.5', getTypeBadgeClass(type), className)}
    >
      {type.replace('_', ' ')}
    </Badge>
  )
}
