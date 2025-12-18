// Backend-aligned GRN statuses
// GRN Flow:
// PENDING_QC → IN_INSPECTION → PASSED/PARTIAL_PASS/FAILED → PARTIAL_STOCK/STOCKED → CLOSED
//            ↓
//           REJECTED (can happen at various stages)

export const GRN_STATUSES = [
  { value: 'PENDING_QC', label: 'Pending QC' },
  { value: 'IN_INSPECTION', label: 'In Inspection' },
  { value: 'PASSED', label: 'Passed' },
  { value: 'PARTIAL_PASS', label: 'Partial Pass' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'PARTIAL_STOCK', label: 'Partial Stock' },
  { value: 'STOCKED', label: 'Stocked' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CLOSED', label: 'Closed' },
]

export function getStatusBadgeClass(status: string) {
  const classes: Record<string, string> = {
    PENDING_QC:
      'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
    IN_INSPECTION:
      'bg-purple-500/15 text-purple-600 border-purple-500/30 dark:bg-purple-500/25 dark:text-purple-100',
    PASSED:
      'bg-green-500/15 text-green-600 border-green-500/30 dark:bg-green-500/25 dark:text-green-100',
    PARTIAL_PASS:
      'bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/25 dark:text-blue-100',
    FAILED:
      'bg-red-500/15 text-red-600 border-red-500/30 dark:bg-red-500/25 dark:text-red-100',
    PARTIAL_STOCK:
      'bg-cyan-500/15 text-cyan-600 border-cyan-500/30 dark:bg-cyan-500/25 dark:text-cyan-100',
    STOCKED:
      'bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/25 dark:text-emerald-100',
    REJECTED:
      'bg-rose-500/15 text-rose-600 border-rose-500/30 dark:bg-rose-500/25 dark:text-rose-100',
    CLOSED:
      'bg-slate-500/15 text-slate-600 border-slate-500/30 dark:bg-slate-500/25 dark:text-slate-100',
  }
  return classes[status] || ''
}
