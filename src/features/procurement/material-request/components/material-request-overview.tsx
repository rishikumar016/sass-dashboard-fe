import { useApi } from '@/api'
import {
  CheckCircle2,
  Clock,
  FileText,
  Package,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingScreen } from '@/components/loading-screen'

export function MaterialRequestOverview() {
  const { useMaterialRequestStatistics } = useApi()
  const { data: dashboardData, isLoading } = useMaterialRequestStatistics()

  const stats = dashboardData?.data as any

  // Main KPI Cards
  const kpiCards = [
    {
      title: 'Total Requests',
      value: stats?.total_requests ?? 0,
      icon: FileText,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10 rounded-full',
      description: 'All material requests',
    },
    {
      title: 'Pending Requests',
      value: stats?.pending_requests ?? 0,
      icon: Clock,
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-500/10 rounded-full',
      badge: (stats?.pending_requests ?? 0) > 0 ? 'Needs Review' : null,
    },
    {
      title: 'Approved Requests',
      value: stats?.approved_requests ?? 0,
      icon: CheckCircle2,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-500/10 rounded-full',
    },
    {
      title: 'Fulfilled Requests',
      value: stats?.fulfilled_requests ?? 0,
      icon: Package,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-500/10 rounded-full',
    },
    {
      title: 'Overdue Requests',
      value: stats?.overdue_requests ?? 0,
      icon: XCircle,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-500/10 rounded-full',
      badge: (stats?.overdue_requests ?? 0) > 0 ? 'Action Required' : null,
    },
    {
      title: 'Urgent Requests',
      value: stats?.urgent_requests ?? 0,
      icon: Zap,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-500/10 rounded-full',
      badge: (stats?.urgent_requests ?? 0) > 0 ? 'High Priority' : null,
    },
  ]

  // Fulfillment Stats
  const fulfillmentStats = [
    {
      title: 'Total Items Requested',
      value: stats?.fulfillment_stats?.total_items_requested ?? 0,
      icon: Package,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10 rounded-full',
    },
    {
      title: 'Total Items Fulfilled',
      value: stats?.fulfillment_stats?.total_items_fulfilled ?? 0,
      icon: CheckCircle2,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-500/10 rounded-full',
    },
    {
      title: 'Average Fulfillment Rate',
      value: `${stats?.fulfillment_stats?.average_fulfillment_rate ?? 0}%`,
      icon: TrendingUp,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-500/10 rounded-full',
    },
    {
      title: 'Avg Fulfillment Time',
      value: `${stats?.fulfillment_stats?.average_fulfillment_time_days ?? 0} days`,
      icon: Clock,
      color: 'text-cyan-600 dark:text-cyan-400',
      bgColor: 'bg-cyan-500/10 rounded-full',
    },
  ]

  if (isLoading) {
    return <LoadingScreen className='min-h-[400px]' />
  }

  return (
    <div className='space-y-8'>
      {/* Main KPI Cards */}
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {kpiCards.map((stat) => (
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
                    variant={
                      stat.title === 'Overdue Requests'
                        ? 'destructive'
                        : stat.title === 'Urgent Requests'
                          ? 'default'
                          : 'secondary'
                    }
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

      {/* Fulfillment Statistics */}
      <div className='space-y-4'>
        <div className='flex items-center gap-2'>
          <div className='bg-primary/10 rounded-lg p-2'>
            <TrendingUp className='text-primary h-5 w-5' />
          </div>
          <div>
            <h3 className='text-lg font-semibold'>Fulfillment Statistics</h3>
            <p className='text-muted-foreground text-sm'>
              Track item fulfillment performance
            </p>
          </div>
        </div>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {fulfillmentStats.map((stat) => (
            <Card
              key={stat.title}
              className='group transition-all hover:shadow-lg'
            >
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                  {stat.title}
                </CardTitle>
                <div
                  className={cn(
                    'rounded-lg p-2 transition-transform group-hover:scale-110',
                    stat.bgColor
                  )}
                >
                  <stat.icon className={cn('h-4 w-4', stat.color)} />
                </div>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Breakdown Cards */}
      {/* <div className='grid gap-4 lg:grid-cols-3'>
        <Card className='transition-all hover:shadow-lg'>
          <CardHeader className='pb-4'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <div className='rounded-lg bg-blue-500/10 p-1.5'>
                <FileText className='h-4 w-4 text-blue-600 dark:text-blue-400' />
              </div>
              Requests by Status
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            {stats?.requests_by_status &&
            Object.keys(stats.requests_by_status).length > 0 ? (
              Object.entries(stats.requests_by_status).map(
                ([status, count]) => (
                  <div
                    key={status}
                    className='hover:bg-muted/50 flex items-center justify-between rounded-lg border border-dashed p-3 transition-colors'
                  >
                    <Badge
                      variant='secondary'
                      className={cn(
                        'text-xs font-medium',
                        getStatusColor(status)
                      )}
                    >
                      {status}
                    </Badge>
                    <span className='text-2xl font-bold'>
                      {Number(count)}
                    </span>
                  </div>
                )
              )
            ) : (
              <p className='text-muted-foreground py-8 text-center text-sm'>
                No data available
              </p>
            )}
          </CardContent>
        </Card>

        <Card className='transition-all hover:shadow-lg'>
          <CardHeader className='pb-4'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <div className='rounded-lg bg-orange-500/10 p-1.5'>
                <AlertTriangle className='h-4 w-4 text-orange-600 dark:text-orange-400' />
              </div>
              Requests by Priority
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
          {stats?.requests_by_priority &&
            Object.keys(stats.requests_by_priority).length > 0 ? (
              Object.entries(stats.requests_by_priority).map(
                ([priority, count]) => (
                  <div
                    key={priority}
                    className='hover:bg-muted/50 flex items-center justify-between rounded-lg border border-dashed p-3 transition-colors'
                  >
                    <Badge
                      variant='secondary'
                      className={cn(
                        'text-xs font-medium',
                        getPriorityColor(priority)
                      )}
                    >
                      {priority}
                    </Badge>
                    <span className='text-2xl font-bold'>
                      {Number(count)}
                    </span>
                  </div>
                )
              )
            ) : (
              <p className='text-muted-foreground py-8 text-center text-sm'>
                No data available
              </p>
            )}
          </CardContent>
        </Card>

        <Card className='transition-all hover:shadow-lg'>
          <CardHeader className='pb-4'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <div className='rounded-lg bg-purple-500/10 p-1.5'>
                <Package className='h-4 w-4 text-purple-600 dark:text-purple-400' />
              </div>
              Requests by Type
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
          {stats?.requests_by_type &&
            Object.keys(stats.requests_by_type).length > 0 ? (
              Object.entries(stats.requests_by_type).map(([type, count]) => (
                <div
                  key={type}
                  className='hover:bg-muted/50 flex items-center justify-between rounded-lg border border-dashed p-3 transition-colors'
                >
                  <Badge
                    variant='secondary'
                    className={cn('text-xs font-medium', getTypeColor(type))}
                  >
                    {type}
                  </Badge>
                  <span className='text-2xl font-bold'>
                    {Number(count)}
                  </span>
                </div>
              ))
            ) : (
              <p className='text-muted-foreground py-8 text-center text-sm'>
                No data available
              </p>
            )}
          </CardContent>
        </Card>
      </div> */}
    </div>
  )
}
