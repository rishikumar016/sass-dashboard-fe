interface PriorityStyles {
  text: string
  bg: string
  dot: string
}

export const PRIORITY_ORDER: readonly string[] = [
  'critical',
  'high',
  'medium',
  'low',
] as const

export const PRIORITY_STYLES: Record<string, PriorityStyles> = {
  critical: {
    dot: 'bg-red-500',
    text: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-500/10',
  },
  high: {
    dot: 'bg-orange-500',
    text: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-500/10',
  },
  medium: {
    dot: 'bg-yellow-500',
    text: 'text-yellow-600 dark:text-yellow-400',
    bg: 'bg-yellow-500/10',
  },
  low: {
    dot: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
}
