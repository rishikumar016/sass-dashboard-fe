// Backend-aligned quotation statuses
export const QUOTATION_STATUSES = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'WITHDRAWN', label: 'Withdrawn' },
]

export function getStatusBadgeClass(status: string) {
  const classes: Record<string, string> = {
    DRAFT:
      'bg-slate-500/15 text-slate-600 border-slate-500/30 dark:bg-slate-500/25 dark:text-slate-100',
    SUBMITTED:
      'bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/25 dark:text-blue-100',
    ACCEPTED:
      'bg-green-500/15 text-green-600 border-green-500/30 dark:bg-green-500/25 dark:text-green-100',
    UNDER_REVIEW:
      'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
    REJECTED:
      'bg-red-500/15 text-red-600 border-red-500/30 dark:bg-red-500/25 dark:text-red-100',
    EXPIRED:
      'bg-gray-500/15 text-gray-600 border-gray-500/30 dark:bg-gray-500/25 dark:text-gray-100',
    WITHDRAWN:
      'bg-gray-500/15 text-gray-600 border-gray-500/30 dark:bg-gray-500/25 dark:text-gray-100',
  }
  return classes[status] || ''
}
