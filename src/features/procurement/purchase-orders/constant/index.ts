// DRAFT	View, Edit, Submit for Approval, Delete
// SUBMITTED	View, Approve, Reject
// APPROVED	View, Issue to Vendor, Cancel
// ISSUED	View, Create GRN, Cancel
// PARTIALLY_RECEIVED	View, Create GRN (for remaining), Cancel
// RECEIVED	View, Close PO
// CLOSED	View, Reopen (if needed)
// REJECTED	View (read-only)
// CANCELLED	View (read-only)

export const PO_STATUSES = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'ISSUED', label: 'Issued' },
  { value: 'PARTIALLY_RECEIVED', label: 'Partially Received' },
  { value: 'RECEIVED', label: 'Received' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export function getStatusBadgeClass(status: string) {
  const classes: Record<string, string> = {
    DRAFT:
      'bg-slate-500/15 text-slate-600 border-slate-500/30 dark:bg-slate-500/25 dark:text-slate-100',
    SUBMITTED:
      'bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/25 dark:text-blue-100',
    APPROVED:
      'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
    ISSUED:
      'bg-purple-500/15 text-purple-600 border-purple-500/30 dark:bg-purple-500/25 dark:text-purple-100',
    PARTIALLY_RECEIVED:
      'bg-indigo-500/15 text-indigo-600 border-indigo-500/30 dark:bg-indigo-500/25 dark:text-indigo-100',
    RECEIVED:
      'bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/25 dark:text-emerald-100',
    REJECTED:
      'bg-teal-500/15 text-teal-600 border-teal-500/30 dark:bg-teal-500/25 dark:text-teal-100',
    CLOSED:
      'bg-gray-500/15 text-gray-600 border-gray-500/30 dark:bg-gray-500/25 dark:text-gray-100',
    CANCELLED:
      'bg-gray-500/15 text-gray-600 border-gray-500/30 dark:bg-gray-500/25 dark:text-gray-100',
  }
  return classes[status] ?? ''
}
