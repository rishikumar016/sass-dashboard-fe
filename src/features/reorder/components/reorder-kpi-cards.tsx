import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  AlertTriangle,
  TrendingUp,
  Clock,
  RefreshCw,
  Bell,
  Download,
  Play,
} from 'lucide-react'
import { ReorderKPI } from '../types'
import { cn } from '@/lib/utils'

interface ReorderKPICardsProps {
  data: ReorderKPI
  onRunCheck?: () => void
  onGenerateAlerts?: () => void
  onExport?: () => void
}

export function ReorderKPICards({
  data,
  onRunCheck,
  onGenerateAlerts,
  onExport,
}: ReorderKPICardsProps) {
  const kpiCards = [
    {
      title: 'Total Alerts',
      value: data.total_alerts,
      icon: Bell,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
      trend: '+12% from last week',
    },
    {
      title: 'Critical Alerts',
      value: data.critical_alerts,
      icon: AlertTriangle,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-500/10',
      badge: data.critical_alerts > 0 ? 'Needs Attention' : null,
    },
    {
      title: 'Avg Lead Time',
      value: `${data.average_lead_time} days`,
      icon: Clock,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Last Generated',
      value: new Date(data.last_generated).toLocaleDateString(),
      icon: TrendingUp,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-500/10',
      subtitle: `Next check: ${new Date(data.next_check).toLocaleDateString()}`,
    },
  ]

  // Calculate time until next check
  const hoursUntilCheck = Math.round(
    (new Date(data.next_check).getTime() - Date.now()) / (1000 * 60 * 60)
  )

  return (
    <div className='space-y-6'>
      {/* KPI Cards */}
      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-4'>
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
              {stat.subtitle && (
                <p className='text-xs text-muted-foreground'>{stat.subtitle}</p>
              )}
              {stat.trend && (
                <p className='text-xs text-green-600 dark:text-green-400'>
                  {stat.trend}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions Bar */}
      <Card className='border-2'>
        <CardContent className='flex items-center justify-between p-4'>
          <div className='flex items-center gap-2'>
            <RefreshCw className='h-5 w-5 text-muted-foreground' />
            <div>
              <p className='text-sm font-medium'>
                Last checked {Math.abs(hoursUntilCheck - 24)} hours ago
              </p>
              <p className='text-xs text-muted-foreground'>
                Next auto-check in {hoursUntilCheck}h
              </p>
            </div>
          </div>
          <div className='flex gap-2'>
            <Button variant='outline' size='sm' onClick={onRunCheck}>
              <Play className='mr-2 h-4 w-4' />
              Run Reorder Check
            </Button>
            <Button variant='outline' size='sm' onClick={onGenerateAlerts}>
              <Bell className='mr-2 h-4 w-4' />
              Generate Alerts
            </Button>
            <Button variant='outline' size='sm' onClick={onExport}>
              <Download className='mr-2 h-4 w-4' />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
