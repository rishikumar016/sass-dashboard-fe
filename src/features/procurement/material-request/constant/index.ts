import { AlertCircle, AlertTriangle, Circle, Info } from 'lucide-react'

export const MATERIAL_REQUEST_STATUSES = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING', label: 'Pending Approval' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'PARTIALLY_FULFILLED', label: 'Partially Fulfilled' },
  { value: 'FULFILLED', label: 'Fulfilled' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export const MATERIAL_REQUEST_PRIORITIES = [
  { value: 'CRITICAL', label: 'Critical', icon: AlertCircle },
  { value: 'HIGH', label: 'High', icon: AlertTriangle },
  { value: 'MEDIUM', label: 'Medium', icon: Info },
  { value: 'LOW', label: 'Low', icon: Circle },
]

export const MATERIAL_REQUEST_TYPES = [
  { value: 'PRODUCTION', label: 'Production' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'CONSUMPTION', label: 'Consumption' },
  { value: 'PROJECT', label: 'Project' },
  { value: 'STOCK_REPLENISHMENT', label: 'Stock Replenishment' },
]

export function getStatusBadgeClass(status: string) {
  const classes: Record<string, string> = {
    DRAFT:
      'bg-slate-500/15 text-slate-600 border-slate-500/30 dark:bg-slate-500/25 dark:text-slate-100',
    PENDING:
      'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
    APPROVED:
      'bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/25 dark:text-emerald-100',
    REJECTED:
      'bg-rose-500/15 text-rose-600 border-rose-500/30 dark:bg-rose-500/25 dark:text-rose-100',
    PARTIALLY_FULFILLED:
      'bg-purple-500/15 text-purple-600 border-purple-500/30 dark:bg-purple-500/25 dark:text-purple-100',
    FULFILLED:
      'bg-teal-500/15 text-teal-600 border-teal-500/30 dark:bg-teal-500/25 dark:text-teal-100',
    CANCELLED:
      'bg-gray-500/15 text-gray-600 border-gray-500/30 dark:bg-gray-500/25 dark:text-gray-100',
  }
  return classes[status] || ''
}

export function getPriorityBadgeClass(priority: string) {
  const classes: Record<string, string> = {
    CRITICAL:
      'bg-rose-500/15 text-rose-600 border-rose-500/30 dark:bg-rose-500/25 dark:text-rose-100 animate-pulse',
    HIGH: 'bg-orange-500/15 text-orange-600 border-orange-500/30 dark:bg-orange-500/25 dark:text-orange-100',
    MEDIUM:
      'bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/25 dark:text-blue-100',
    LOW: 'bg-slate-500/15 text-slate-600 border-slate-500/30 dark:bg-slate-500/25 dark:text-slate-100',
  }
  return classes[priority] || ''
}

export function getTypeBadgeClass(type?: string) {
  const classes: Record<string, string> = {
    PRODUCTION:
      'bg-purple-500/15 text-purple-600 border-purple-500/30 dark:bg-purple-500/25 dark:text-purple-100',
    MAINTENANCE:
      'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
    CONSUMPTION:
      'bg-cyan-500/15 text-cyan-600 border-cyan-500/30 dark:bg-cyan-500/25 dark:text-cyan-100',
    PROJECT:
      'bg-indigo-500/15 text-indigo-600 border-indigo-500/30 dark:bg-indigo-500/25 dark:text-indigo-100',
    STOCK_REPLENISHMENT:
      'bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/25 dark:text-emerald-100',
  }
  return classes[type || ''] || ''
}
