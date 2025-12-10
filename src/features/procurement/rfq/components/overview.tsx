import { useQuery } from '@tanstack/react-query'
import { getProcurementRfqsDashboardStatsOptions } from 'client/@tanstack/react-query.gen'
import {
  AlarmClock,
  AlertTriangle,
  BarChart3,
  FileText,
  Medal,
  Megaphone,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingScreen } from '@/components/loading-screen'

type RfqDashboardStat = {
  total_draft: number
  total_published: number
  total_awarded: number
  avg_quotations_per_rfq: number
  upcoming_deadlines: number
  by_priority: { priority: string; count: number }[]
  by_status: { status: string; count: number }[]
}

export function RFQOverview() {
  const { data: dashboardData, isLoading } = useQuery({
    ...getProcurementRfqsDashboardStatsOptions(),
  })

  const stats = dashboardData?.data as RfqDashboardStat | undefined

  const kpiCards = [
    {
      title: 'Draft RFQs',
      value: stats?.total_draft ?? 0,
      icon: FileText,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10 rounded-full',
    },
    {
      title: 'Published RFQs',
      value: stats?.total_published ?? 0,
      icon: Megaphone,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-500/10 rounded-full',
    },
    {
      title: 'Awarded RFQs',
      value: stats?.total_awarded ?? 0,
      icon: Medal,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-500/10 rounded-full',
    },
    {
      title: 'Avg Quotations / RFQ',
      value: stats?.avg_quotations_per_rfq ?? 0,
      icon: BarChart3,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-500/10 rounded-full',
    },
    {
      title: 'Upcoming Deadlines',
      value: stats?.upcoming_deadlines ?? 0,
      icon: AlarmClock,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-500/10 rounded-full',
      badge: (stats?.upcoming_deadlines ?? 0) > 0 ? 'Action Needed' : null,
    },
  ]

  const byPriority: { priority: string; count: number }[] =
    stats?.by_priority ?? []
  const byStatus: { status: string; count: number }[] = stats?.by_status ?? []

  const totalPriority = byPriority.reduce((sum, item) => {
    return sum + (item?.count ?? 0)
  }, 0)

  const totalStatus = byStatus.reduce((sum, item) => {
    return sum + (item?.count ?? 0)
  }, 0)

  const getPriorityColor = (priority: string) => {
    switch (priority?.toUpperCase()) {
      case 'HIGH':
        return 'bg-red-500/10 text-red-600 dark:text-red-400'
      case 'MEDIUM':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
      case 'LOW':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'DRAFT':
        return 'bg-slate-500/10 text-slate-700 dark:text-slate-300'
      case 'PUBLISHED':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      case 'AWARDED':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  if (isLoading) {
    return <LoadingScreen className='min-h-[400px]' />
  }

  return (
    <div className='space-y-8'>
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

      <div className='grid gap-4 lg:grid-cols-2'>
        <Card className='transition-all hover:shadow-lg'>
          <CardHeader className='pb-4'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <div className='rounded-lg bg-orange-500/10 p-1.5'>
                <AlertTriangle className='h-4 w-4 text-orange-600 dark:text-orange-400' />
              </div>
              RFQs by Priority
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            {byPriority.length ? (
              byPriority.map(
                ({ priority, count }: { priority: string; count: number }) => {
                  const percent =
                    totalPriority > 0
                      ? Math.round(((count ?? 0) / totalPriority) * 100)
                      : 0

                  return (
                    <div
                      key={priority}
                      className='hover:bg-muted/50 flex flex-col gap-2 rounded-lg border border-dashed p-3 transition-colors'
                    >
                      <div className='flex items-center justify-between'>
                        <Badge
                          variant='secondary'
                          className={cn(
                            'text-xs font-medium',
                            getPriorityColor(priority ?? '')
                          )}
                        >
                          {priority ?? 'Unknown'}
                        </Badge>
                        <div className='flex items-center gap-2'>
                          <span className='text-sm font-semibold'>{count}</span>
                          <span className='text-muted-foreground text-xs'>
                            {percent}%
                          </span>
                        </div>
                      </div>
                      <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                        <div
                          className='h-full rounded-full bg-orange-500 transition-all'
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )
                }
              )
            ) : (
              <p className='text-muted-foreground py-8 text-center text-sm'>
                No priority data
              </p>
            )}
          </CardContent>
        </Card>

        <Card className='transition-all hover:shadow-lg'>
          <CardHeader className='pb-4'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <div className='rounded-lg bg-blue-500/10 p-1.5'>
                <BarChart3 className='h-4 w-4 text-blue-600 dark:text-blue-400' />
              </div>
              RFQs by Status
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            {byStatus.length ? (
              byStatus.map(
                ({ status, count }: { status: string; count: number }) => {
                  const percent =
                    totalStatus > 0
                      ? Math.round(((count ?? 0) / totalStatus) * 100)
                      : 0

                  return (
                    <div
                      key={status}
                      className='hover:bg-muted/50 flex flex-col gap-2 rounded-lg border border-dashed p-3 transition-colors'
                    >
                      <div className='flex items-center justify-between'>
                        <Badge
                          variant='secondary'
                          className={cn(
                            'text-xs font-medium',
                            getStatusColor(status ?? '')
                          )}
                        >
                          {status ?? 'Unknown'}
                        </Badge>
                        <div className='flex items-center gap-2'>
                          <span className='text-sm font-semibold'>{count}</span>
                          <span className='text-muted-foreground text-xs'>
                            {percent}%
                          </span>
                        </div>
                      </div>
                      <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                        <div
                          className='h-full rounded-full bg-blue-500 transition-all'
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )
                }
              )
            ) : (
              <p className='text-muted-foreground py-8 text-center text-sm'>
                No status data
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
