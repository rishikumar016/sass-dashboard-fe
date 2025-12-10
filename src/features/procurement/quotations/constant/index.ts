export const QUOTATION_STATUSES = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'UNDER_EVALUATION', label: 'Under Evaluation' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'AWARDED', label: 'Awarded' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'WITHDRAWN', label: 'Withdrawn' },
]

export function getStatusBadgeClass(status: string) {
  const classes: Record<string, string> = {
    DRAFT:
      'bg-slate-500/15 text-slate-600 border-slate-500/30 dark:bg-slate-500/25 dark:text-slate-100',
    SUBMITTED:
      'bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/25 dark:text-blue-100',
    UNDER_EVALUATION:
      'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
    SHORTLISTED:
      'bg-purple-500/15 text-purple-600 border-purple-500/30 dark:bg-purple-500/25 dark:text-purple-100',
    AWARDED:
      'bg-indigo-500/15 text-indigo-600 border-indigo-500/30 dark:bg-indigo-500/25 dark:text-indigo-100',
    REJECTED:
      'bg-teal-500/15 text-teal-600 border-teal-500/30 dark:bg-teal-500/25 dark:text-teal-100',
    WITHDRAWN:
      'bg-gray-500/15 text-gray-600 border-gray-500/30 dark:bg-gray-500/25 dark:text-gray-100',
  }
  return classes[status] || ''
}
