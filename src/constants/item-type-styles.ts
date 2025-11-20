const ITEM_TYPE_BADGE_ENTRIES = [
  [
    'RAW_MATERIAL',
    'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30 dark:border-blue-500/50',
  ],
  [
    'COMPONENT',
    'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30 dark:border-purple-500/50',
  ],
  [
    'FINISHED_PRODUCT',
    'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30 dark:border-green-500/50',
  ],
] as const

const DEFAULT_ITEM_TYPE = 'RAW_MATERIAL'

export const itemTypeBadgeVariants = new Map<string, string>(
  ITEM_TYPE_BADGE_ENTRIES
)

export function getItemTypeBadgeClass(type?: string) {
  const normalized = type ?? DEFAULT_ITEM_TYPE
  return (
    itemTypeBadgeVariants.get(normalized) ??
    itemTypeBadgeVariants.get(DEFAULT_ITEM_TYPE) ??
    ''
  )
}

