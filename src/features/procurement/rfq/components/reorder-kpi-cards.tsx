import { useApi } from '@/api'
import { AlertTriangle, BarChart3, Bell } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingScreen } from '@/components/loading-screen'

import { PRIORITY_ORDER, PRIORITY_STYLES } from '../constant/priority-styles'

export function ReorderKPICards() {
  const { useComprehensiveReorderReport } = useApi()
  const { data: comprehensiveReorderReport, isLoading } =
    useComprehensiveReorderReport()

  // KPI CARDS
  const kpiCards = [
    {
      title: 'Total Pending Alerts',
      value:
        (comprehensiveReorderReport?.data as any)?.total_pending_alerts ?? 0,
      icon: Bell,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: ' Below Reorder Point',
      value:
        (comprehensiveReorderReport?.data as any)?.total_items_to_reorder ?? 0,
      icon: AlertTriangle,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-500/10',
      badge:
        (comprehensiveReorderReport?.data as any)?.total_items_to_reorder > 0
          ? 'Needs Attention'
          : null,
    },
  ]

  // PRIORITY BREAKDOWN
  const priorityBreakdown = (comprehensiveReorderReport?.data as any)
    ?.priority_breakdown ?? {
    critical: 0,
    high: 0,
    low: 0,
    medium: 0,
  }

  // UTILITY FUNCTIONS
  const totalPriorityAlerts = Object.values(
    priorityBreakdown as Record<string, number>
  ).reduce((sum, val) => sum + (val || 0), 0)

  const formatPriorityLabel = (priority: string) =>
    priority.charAt(0).toUpperCase() + priority.slice(1)

  if (isLoading) {
    return <LoadingScreen className='min-h-[400px]' />
  }

  // RENDER
  return (
    <div className='space-y-6'>
      {/* KPI Cards */}
      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        {kpiCards.map((stat) => (
          <Card
            key={stat.title}
            className='hover:border-primary/50 border-2 transition-all hover:shadow-md'
          >
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-muted-foreground text-sm font-medium'>
                  {stat.title}
                </CardTitle>
                <div className={cn('rounded-full p-2', stat.bgColor)}>
                  <stat.icon className={cn('h-4 w-4', stat.color)} />
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='flex items-end justify-between'>
                <div className='text-3xl font-bold'>{stat.value}</div>
                {stat.badge && (
                  <Badge variant='destructive' className='text-xs'>
                    {stat.badge}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        <Card
          key='priority-breakdown'
          className='hover:border-primary/50 border-2 transition-all hover:shadow-md'
        >
          <CardHeader className='pb-3'>
            <div className='flex items-center justify-between'>
              <CardTitle className='text-muted-foreground text-sm font-medium'>
                Priority Breakdown
              </CardTitle>
              <div className='rounded-full bg-purple-500/10 p-2'>
                <BarChart3 className='h-4 w-4 text-purple-600 dark:text-purple-400' />
              </div>
            </div>
          </CardHeader>
          <CardContent className='space-y-3'>
            {PRIORITY_ORDER.map((priority) => {
              const value =
                (priorityBreakdown as Record<string, number>)[priority] ?? 0
              const percent =
                totalPriorityAlerts > 0
                  ? Math.round((value / totalPriorityAlerts) * 100)
                  : 0
              const styles = PRIORITY_STYLES[priority] || PRIORITY_STYLES.low

              return (
                <div key={priority} className='space-y-1.5'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <span
                        className={cn('h-2 w-2 rounded-full', styles.dot)}
                      />
                      <span className='text-sm font-medium'>
                        {formatPriorityLabel(priority)}
                      </span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <span
                        className={cn('text-sm font-semibold', styles.text)}
                      >
                        {value}
                      </span>
                      <span className='text-muted-foreground text-xs'>
                        {percent}%
                      </span>
                    </div>
                  </div>
                  <div className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        styles.dot
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
