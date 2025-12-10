import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import { getTypeBadgeClass } from '../../constant'

interface MaterialRequestTypeBadgeProps {
  type: string
  className?: string
}

export function MaterialRequestTypeBadge({
  type,
  className,
}: MaterialRequestTypeBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn('gap-1.5', getTypeBadgeClass(type), className)}
    >
      {type.replace('_', ' ')}
    </Badge>
  )
}
