import { useApi } from '@/api'
import { ServicesPurchaseOrderDashboardStats } from 'client'
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Package,
  Send,
  Truck,
  XCircle,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingScreen } from '@/components/loading-screen'

export function PurchaseOrderOverview() {
  const { usePurchaseOrdersDashboardStats } = useApi()
  const { data: dashboardData, isLoading } = usePurchaseOrdersDashboardStats()

  const stats = dashboardData?.data as ServicesPurchaseOrderDashboardStats

  // Main KPI Cards - Key metrics at a glance
  const KPI_CARDS = [
    {
      title: 'Total POs',
      value: stats?.total_pos ?? 0,
      icon: FileText,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10 rounded-full',
    },
    {
      title: 'Total Value',
      value: stats?.total_value
        ? `₹${(stats.total_value / 1000).toFixed(1)}K`
        : '₹0',
      icon: DollarSign,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-500/10 rounded-full',
    },
    {
      title: 'Pending Deliveries',
      value: stats?.pending_deliveries ?? 0,
      icon: Truck,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-500/10 rounded-full',
      badge: (stats?.pending_deliveries ?? 0) > 0 ? 'Awaiting' : null,
    },
    {
      title: 'Overdue Deliveries',
      value: stats?.overdue_deliveries ?? 0,
      icon: AlertTriangle,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-500/10 rounded-full',
      badge: (stats?.overdue_deliveries ?? 0) > 0 ? 'Action Needed' : null,
    },
  ]

  // Status breakdown data
  const STATUS_BREAKDOWN = [
    {
      status: 'Draft',
      count: stats?.draft_pos ?? 0,
      color: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
      dotColor: 'bg-slate-500',
      icon: FileText,
    },
    {
      status: 'Pending Approval',
      count: stats?.pending_approval_pos ?? 0,
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      dotColor: 'bg-amber-500',
      icon: Clock,
    },
    {
      status: 'Approved',
      count: stats?.approved_pos ?? 0,
      color: 'bg-green-500/10 text-green-600 dark:text-green-400',
      dotColor: 'bg-green-500',
      icon: CheckCircle2,
    },
    {
      status: 'Issued',
      count: stats?.issued_pos ?? 0,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
      dotColor: 'bg-blue-500',
      icon: Send,
    },
    {
      status: 'Partially Received',
      count: stats?.partially_received_pos ?? 0,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      dotColor: 'bg-purple-500',
      icon: Package,
    },
    {
      status: 'Received',
      count: stats?.received_pos ?? 0,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      dotColor: 'bg-emerald-500',
      icon: Package,
    },
    {
      status: 'Closed',
      count: stats?.closed_pos ?? 0,
      color: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
      dotColor: 'bg-gray-500',
      icon: CheckCircle2,
    },
    {
      status: 'Cancelled',
      count: stats?.cancelled_pos ?? 0,
      color: 'bg-red-500/10 text-red-600 dark:text-red-400',
      dotColor: 'bg-red-500',
      icon: XCircle,
    },
  ]

  const TOTAL_STATUS = STATUS_BREAKDOWN.reduce(
    (sum, item) => sum + item.count,
    0
  )

  if (isLoading) {
    return <LoadingScreen className='min-h-[400px]' />
  }

  return (
    <div className='space-y-8'>
      {/* KPI Cards */}
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {KPI_CARDS.map((stat) => (
          <Card
            key={stat.title}
            className='group relative overflow-hidden transition-all hover:shadow-lg'
          >
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-muted-foreground text-sm font-medium'>
                {stat.title}
              </CardTitle>
              <div
                className={cn(
                  'rounded-lg p-2.5 transition-transform group-hover:scale-110',
                  stat.bgColor
                )}
              >
                <stat.icon className={cn('h-5 w-5', stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className='flex items-end justify-between'>
                <div className='space-y-1'>
                  <div className='text-3xl font-bold tracking-tight'>
                    {stat.value}
                  </div>
                </div>
                {stat.badge && (
                  <Badge
                    variant='destructive'
                    className='h-6 text-xs font-medium'
                  >
                    {stat.badge}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Status Breakdown */}
      <div className='grid gap-4 lg:grid-cols-2'>
        <Card className='transition-all hover:shadow-lg lg:col-span-2'>
          <CardHeader className='pb-4'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <div className='rounded-lg bg-blue-500/10 p-1.5'>
                <BarChart3 className='h-4 w-4 text-blue-600 dark:text-blue-400' />
              </div>
              Purchase Orders by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
              {STATUS_BREAKDOWN.map(({ status, count, color, dotColor }) => {
                const percent =
                  TOTAL_STATUS > 0
                    ? Math.round((count / TOTAL_STATUS) * 100)
                    : 0

                return (
                  <div
                    key={status}
                    className='hover:bg-muted/50 flex flex-col gap-2 rounded-lg border border-dashed p-3 transition-colors'
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2'>
                        <div className={cn('h-2 w-2 rounded-full', dotColor)} />
                        <Badge
                          variant='secondary'
                          className={cn('text-xs font-medium', color)}
                        >
                          {status}
                        </Badge>
                      </div>
                      <div className='flex items-center gap-2'>
                        <span className='text-sm font-semibold'>{count}</span>
                        <span className='text-muted-foreground text-xs'>
                          {percent}%
                        </span>
                      </div>
                    </div>
                    <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          dotColor
                        )}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
