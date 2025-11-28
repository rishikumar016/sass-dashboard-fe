interface AlertConfigs {
  label: string
  variant: 'default' | 'secondary' | 'destructive' | 'outline'
  className: string
}

export const PRIORITY_CONFIG: Record<string, AlertConfigs> = {
  critical: {
    label: 'Critical',
    variant: 'destructive',
    className: 'bg-red-500/10 text-red-600 hover:bg-red-500/20',
  },
  high: {
    label: 'High',
    variant: 'default',
    className: 'bg-orange-500/10 text-orange-600 hover:bg-orange-500/20',
  },
  medium: {
    label: 'Medium',
    variant: 'secondary',
    className: 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20',
  },
  low: {
    label: 'Low',
    variant: 'outline',
    className: 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20',
  },
}

interface StatusConfigs {
  label: string
  className: string
  bg: string
}

export const STATUS_CONFIG: Record<string, StatusConfigs> = {
  PENDING: {
    label: 'Pending',
    className: 'text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
    bg: 'bg-yellow-500/10',
  },
  ORDERED: {
    label: 'Ordered',
    className: 'text-blue-600 dark:text-blue-400 border-blue-500/20',
    bg: 'bg-blue-500/10',
  },
  RECEIVED: {
    label: 'Received',
    className: 'text-green-600 dark:text-green-400 border-green-500/20',
    bg: 'bg-green-500/10',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'text-red-600 dark:text-red-400 border-red-500/20',
    bg: 'bg-red-500/10',
  },
  IGNORED: {
    label: 'Ignored',
    className: 'text-gray-600 dark:text-gray-400 border-gray-500/20',
    bg: 'bg-gray-500/10',
  },
}
