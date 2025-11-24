import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Package,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  ArrowLeftRight,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

export function StockOverview() {
  // TODO: Replace with actual API calls
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['stock-stats'],
    queryFn: async () => ({
      totalItems: 1247,
      totalValue: 2345678,
      lowStockItems: 23,
      recentMovements: 145,
      todayReceipts: 12,
      todayIssues: 34,
      todayTransfers: 5,
      todayAdjustments: 2,
    }),
    // Add fallback data
    initialData: {
      totalItems: 0,
      totalValue: 0,
      lowStockItems: 0,
      recentMovements: 0,
      todayReceipts: 0,
      todayIssues: 0,
      todayTransfers: 0,
      todayAdjustments: 0,
    },
  })

  if (isLoading) {
    return (
      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-4'>
        {[...Array(8)].map((_, i) => (
          <Card key={i}>
            <CardHeader className='pb-3'>
              <Skeleton className='h-4 w-24' />
            </CardHeader>
            <CardContent>
              <Skeleton className='h-8 w-full' />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const statCards = [
    {
      title: 'Total Items in Stock',
      value: stats?.totalItems.toLocaleString() || '0',
      icon: Package,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Total Stock Value',
      value: `₹${(stats?.totalValue || 0).toLocaleString()}`,
      icon: TrendingUp,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Low Stock Alerts',
      value: stats?.lowStockItems || '0',
      icon: AlertCircle,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-500/10',
      badge: stats?.lowStockItems ? 'Needs Attention' : null,
    },
    {
      title: 'Recent Movements',
      value: stats?.recentMovements || '0',
      subtitle: 'Last 7 days',
      icon: ArrowLeftRight,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-500/10',
    },
  ]

  const todayActivity = [
    {
      label: 'Receipts',
      count: stats?.todayReceipts || 0,
      icon: TrendingUp,
      color: 'text-green-600',
    },
    {
      label: 'Issues',
      count: stats?.todayIssues || 0,
      icon: TrendingDown,
      color: 'text-red-600',
    },
    {
      label: 'Transfers',
      count: stats?.todayTransfers || 0,
      icon: ArrowLeftRight,
      color: 'text-blue-600',
    },
    {
      label: 'Adjustments',
      count: stats?.todayAdjustments || 0,
      icon: AlertCircle,
      color: 'text-amber-600',
    },
  ]

  return (
    <div className='space-y-6'>
      {/* Main Stats Grid */}
      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-4'>
        {statCards.map((stat) => (
          <Card
            key={stat.title}
            className='border-2 transition-all hover:border-primary/50 hover:shadow-md'
          >
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-sm font-medium text-muted-foreground'>
                  {stat.title}
                </CardTitle>
                <div className={`rounded-full ${stat.bgColor} p-2`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='flex items-end justify-between'>
                <div className='text-3xl font-bold'>{stat.value}</div>
                {stat.badge && (
                  <Badge variant='outline' className='border-orange-500/30 text-xs'>
                    {stat.badge}
                  </Badge>
                )}
              </div>
              {stat.subtitle && (
                <p className='text-xs text-muted-foreground'>{stat.subtitle}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Today's Activity */}
      <Card className='border-2'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Package className='h-5 w-5' />
            Today's Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid gap-4 md:grid-cols-4'>
            {todayActivity.map((activity) => (
              <div
                key={activity.label}
                className='flex items-center justify-between rounded-lg bg-muted/40 p-4 transition-colors hover:bg-muted/60'
              >
                <div className='flex items-center gap-3'>
                  <div className='rounded-full bg-background p-2'>
                    <activity.icon className={`h-5 w-5 ${activity.color}`} />
                  </div>
                  <div>
                    <p className='text-sm font-medium'>{activity.label}</p>
                    <p className='text-2xl font-bold'>{activity.count}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className='border-2'>
        <CardHeader>
          <CardTitle>Quick Links</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid gap-3 md:grid-cols-3'>
            <button className='flex items-center gap-3 rounded-lg border-2 border-dashed p-4 transition-colors hover:border-primary hover:bg-primary/5'>
              <ArrowLeftRight className='h-5 w-5 text-primary' />
              <div className='text-left'>
                <p className='font-medium'>Quick Transfer</p>
                <p className='text-xs text-muted-foreground'>
                  Move stock between locations
                </p>
              </div>
            </button>
            <button className='flex items-center gap-3 rounded-lg border-2 border-dashed p-4 transition-colors hover:border-primary hover:bg-primary/5'>
              <Package className='h-5 w-5 text-primary' />
              <div className='text-left'>
                <p className='font-medium'>Stock Receipt</p>
                <p className='text-xs text-muted-foreground'>Record incoming stock</p>
              </div>
            </button>
            <button className='flex items-center gap-3 rounded-lg border-2 border-dashed p-4 transition-colors hover:border-primary hover:bg-primary/5'>
              <AlertCircle className='h-5 w-5 text-primary' />
              <div className='text-left'>
                <p className='font-medium'>Stock Adjustment</p>
                <p className='text-xs text-muted-foreground'>Correct stock levels</p>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
