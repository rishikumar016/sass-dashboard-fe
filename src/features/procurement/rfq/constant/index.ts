import { zModelsRfqPriority, zModelsRfqType } from 'client/zod.gen'
import { AlertCircle, AlertTriangle, Circle, Info } from 'lucide-react'

export const RFQ_STATUSES = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'QUOTATIONS_RECEIVED', label: 'Quotations Received' },
  { value: 'UNDER_EVALUATION', label: 'Under Evaluation' },
  { value: 'EVALUATED', label: 'Evaluated' },
  { value: 'AWARDED', label: 'Awarded' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export const RFQ_PRIORITIES = [
  {
    value: zModelsRfqPriority.enum.CRITICAL,
    label: 'Critical',
    icon: AlertCircle,
  },
  { value: zModelsRfqPriority.enum.HIGH, label: 'High', icon: AlertTriangle },
  { value: zModelsRfqPriority.enum.MEDIUM, label: 'Medium', icon: Info },
  { value: zModelsRfqPriority.enum.LOW, label: 'Low', icon: Circle },
]

export const RFQ_TYPES = [
  { value: zModelsRfqType.enum.STANDARD, label: 'Standard' },
  { value: zModelsRfqType.enum.URGENT, label: 'Urgent' },
  { value: zModelsRfqType.enum.FRAMEWORK, label: 'Framework' },
  { value: zModelsRfqType.enum.SPOT, label: 'Spot' },
  { value: zModelsRfqType.enum.ANNUAL_CONTRACT, label: 'Annual Contract' },
]

export function getStatusBadgeClass(status: string) {
  const classes: Record<string, string> = {
    DRAFT:
      'bg-slate-500/15 text-slate-600 border-slate-500/30 dark:bg-slate-500/25 dark:text-slate-100',
    PUBLISHED:
      'bg-blue-500/15 text-blue-600 border-blue-500/30 dark:bg-blue-500/25 dark:text-blue-100',
    QUOTATIONS_RECEIVED:
      'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
    UNDER_EVALUATION:
      'bg-purple-500/15 text-purple-600 border-purple-500/30 dark:bg-purple-500/25 dark:text-purple-100',
    EVALUATED:
      'bg-indigo-500/15 text-indigo-600 border-indigo-500/30 dark:bg-indigo-500/25 dark:text-indigo-100',
    AWARDED:
      'bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/25 dark:text-emerald-100',
    CLOSED:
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
    STANDARD:
      'bg-slate-500/15 text-slate-700 border-slate-500/30 dark:bg-slate-500/25 dark:text-slate-100',
    URGENT:
      'bg-rose-500/15 text-rose-600 border-rose-500/30 dark:bg-rose-500/25 dark:text-rose-100 animate-pulse',
    FRAMEWORK:
      'bg-indigo-500/15 text-indigo-600 border-indigo-500/30 dark:bg-indigo-500/25 dark:text-indigo-100',
    SPOT: 'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
    ANNUAL_CONTRACT:
      'bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/25 dark:text-emerald-100',
  }
  return classes[type || ''] || ''
}
