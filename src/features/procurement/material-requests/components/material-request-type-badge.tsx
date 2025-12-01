import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { getTypeBadgeClass } from '../data/constants'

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
