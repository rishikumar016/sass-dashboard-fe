import { useApi } from '@/api'
import {
  BarChart3,
  CheckCircle2,
  Clock,
  FileText,
  IndianRupee,
  Loader2,
  Package,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingScreen } from '@/components/loading-screen'

type VendorPerformanceStat = {
  vendor_id: string
  vendor_name: string
  total_grns: number
  acceptance_rate: number
  on_time_delivery: number
  total_deliveries: number
}

type GrnDashboardStats = {
  total_grns: number
  pending_inspection: number
  inspection_in_progress: number
  pending_stock_update: number
  completed_today: number
  total_received_value: number
  average_acceptance_rate: number
  vendor_performance_stats: VendorPerformanceStat[]
}

export function GrnOverview() {
  const { useGrnDashboardStats } = useApi()
  const { data: dashboardData, isLoading } = useGrnDashboardStats()

  const stats = dashboardData?.data as GrnDashboardStats | undefined

  const KPI_CARDS = [
    {
      title: 'Total GRNs',
      value: stats?.total_grns ?? 0,
      icon: FileText,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10 rounded-full',
    },
    {
      title: 'Pending Inspection',
      value: stats?.pending_inspection ?? 0,
      icon: Clock,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-500/10 rounded-full',
    },
    {
      title: 'Inspection In Progress',
      value: stats?.inspection_in_progress ?? 0,
      icon: Loader2,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-500/10 rounded-full',
    },
    {
      title: 'Pending Stock Update',
      value: stats?.pending_stock_update ?? 0,
      icon: Package,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-500/10 rounded-full',
    },
    {
      title: 'Completed Today',
      value: stats?.completed_today ?? 0,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-500/10 rounded-full',
    },
    {
      title: 'Total Received Value',
      value: stats?.total_received_value
        ? new Intl.NumberFormat('en-IN', {
            maximumFractionDigits: 0,
          }).format(stats.total_received_value)
        : '0',
      icon: IndianRupee,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-500/10 rounded-full',
      prefix: '₹ ',
    },
    {
      title: 'Avg Acceptance Rate',
      value: `${stats?.average_acceptance_rate ?? 0}%`,
      icon: TrendingUp,
      color: 'text-cyan-600 dark:text-cyan-400',
      bgColor: 'bg-cyan-500/10 rounded-full',
    },
  ]

  const vendorStats = stats?.vendor_performance_stats ?? []

  if (isLoading) {
    return <LoadingScreen className='min-h-[400px]' />
  }

  return (
    <div className='space-y-8'>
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
                    {stat.prefix && (
                      <span className='text-2xl'>{stat.prefix}</span>
                    )}
                    {stat.value}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className='grid max-w-4xl gap-4 lg:grid-cols-1'>
        <Card className='transition-all hover:shadow-lg'>
          <CardHeader className='pb-4'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <div className='rounded-lg bg-blue-500/10 p-1.5'>
                <Users className='h-4 w-4 text-blue-600 dark:text-blue-400' />
              </div>
              Vendor Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vendorStats.length ? (
              <div className='space-y-3'>
                {vendorStats.map((vendor) => (
                  <div
                    key={vendor.vendor_id}
                    className='group/vendor hover:bg-muted/50 flex items-center justify-between rounded-lg border p-4 transition-colors'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='flex h-10 w-10 items-center justify-center rounded-full'>
                        <Truck className='h-5 w-5 text-blue-600 dark:text-blue-400' />
                      </div>
                      <div>
                        <p className='font-semibold'>{vendor.vendor_name}</p>
                        <p className='text-muted-foreground text-xs'>
                          {vendor.total_deliveries} total deliveries
                        </p>
                      </div>
                    </div>
                    <div className='flex items-center gap-6'>
                      <div className='text-center'>
                        <p className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
                          {vendor.total_grns}
                        </p>
                        <p className='text-muted-foreground text-xs'>GRNs</p>
                      </div>
                      <div className='bg-border h-8 w-px' />
                      <div className='text-center'>
                        <p className='text-2xl font-bold text-emerald-600 dark:text-emerald-400'>
                          {vendor.acceptance_rate}%
                        </p>
                        <p className='text-muted-foreground text-xs'>
                          Acceptance
                        </p>
                      </div>
                      <div className='bg-border h-8 w-px' />
                      <div className='text-center'>
                        <p
                          className={cn(
                            'text-2xl font-bold',
                            vendor.on_time_delivery >= 80
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : vendor.on_time_delivery >= 50
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-muted-foreground'
                          )}
                        >
                          {vendor.on_time_delivery}%
                        </p>
                        <p className='text-muted-foreground text-xs'>On-Time</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className='flex flex-col items-center justify-center py-12'>
                <div className='rounded-full bg-slate-500/10 p-4'>
                  <BarChart3 className='h-8 w-8 text-slate-500' />
                </div>
                <p className='text-muted-foreground mt-4 text-center text-sm'>
                  No vendor performance data available
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
