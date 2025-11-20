const STATUS_BADGE_ENTRIES = [
  [
    'active',
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 dark:border-emerald-500/50',
  ],
  [
    'inactive',
    'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/30 dark:border-slate-500/50',
  ],
  [
    'invited',
    'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30 dark:border-blue-500/50',
  ],
  [
    'suspended',
    'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30 dark:border-red-500/50',
  ],
] as const

const DEFAULT_STATUS = 'inactive'

export const statusBadgeVariants = new Map<string, string>(STATUS_BADGE_ENTRIES)

export function getStatusBadgeClass(status?: string) {
  const normalized = status?.toLowerCase() ?? DEFAULT_STATUS
  return (
    statusBadgeVariants.get(normalized) ??
    statusBadgeVariants.get(DEFAULT_STATUS) ??
    ''
  )
}

