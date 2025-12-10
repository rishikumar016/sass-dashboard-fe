import { useQuery } from '@tanstack/react-query'
import { useApi } from '@/api'
import {
  AlertTriangle,
  ExternalLink,
  Package,
  TrendingDown,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function LowStockReport() {
  const api = useApi()

  const { data, isLoading } = useQuery({
    queryKey: ['low-stock-items'],
    queryFn: async () => {
      const response = await api.GET('/inventory/reports/low-stock')
      return response.data
    },
  })

  const lowStockItems = data?.data || []

  if (isLoading) {
    return (
      <div className='space-y-4'>
        {[...Array(5)].map((_, i) => (
          <Card key={i}>
            <CardContent className='p-6'>
              <Skeleton className='h-20 w-full' />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (lowStockItems.length === 0) {
    return (
      <Card className='border-2'>
        <CardContent className='flex min-h-[400px] items-center justify-center p-6'>
          <div className='text-center'>
            <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10'>
              <Package className='h-8 w-8 text-green-600' />
            </div>
            <h3 className='text-lg font-semibold'>All Stock Levels Healthy</h3>
            <p className='text-muted-foreground text-sm'>
              No items have reached or fallen below their reorder point
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className='space-y-6'>
      {/* Summary Card */}
      <Card className='border-2 border-orange-500/30 bg-orange-500/5'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle className='flex items-center gap-2'>
              <AlertTriangle className='h-5 w-5 text-orange-600' />
              Low Stock Alerts
            </CardTitle>
            <Badge variant='destructive' className='text-lg'>
              {lowStockItems.length}{' '}
              {lowStockItems.length === 1 ? 'Item' : 'Items'}
            </Badge>
          </div>
          <p className='text-muted-foreground text-sm'>
            The following items have reached or fallen below their reorder point
          </p>
        </CardHeader>
      </Card>

      {/* Low Stock Items List */}
      <div className='grid gap-4'>
        {lowStockItems.map((item: any) => {
          const stockPercentage =
            item.reorder_point > 0
              ? Math.round((item.current_stock / item.reorder_point) * 100)
              : 0
          const isCritical = stockPercentage < 50
          const isWarning = stockPercentage >= 50 && stockPercentage < 100

          return (
            <Card
              key={item.item_id}
              className={cn(
                'border-2 transition-all hover:shadow-md',
                isCritical && 'border-red-500/30 bg-red-500/5',
                isWarning && 'border-orange-500/30 bg-orange-500/5'
              )}
            >
              <CardContent className='p-6'>
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex-1 space-y-3'>
                    <div className='flex items-start justify-between'>
                      <div>
                        <div className='flex items-center gap-2'>
                          <h3 className='text-lg font-semibold'>
                            {item.item_name}
                          </h3>
                          <Badge
                            variant='outline'
                            className={cn(
                              isCritical &&
                                'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-400',
                              isWarning &&
                                'border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-400'
                            )}
                          >
                            {isCritical ? 'Critical' : 'Warning'}
                          </Badge>
                        </div>
                        <p className='text-muted-foreground text-sm'>
                          SKU:{' '}
                          <span className='font-mono'>{item.item_sku}</span>
                        </p>
                      </div>
                    </div>

                    <div className='grid gap-4 md:grid-cols-4'>
                      <div className='bg-background rounded-lg p-3'>
                        <p className='text-muted-foreground text-xs'>
                          Current Stock
                        </p>
                        <div className='flex items-baseline gap-2'>
                          <p className='text-2xl font-bold text-red-600'>
                            {item.current_stock}
                          </p>
                          <p className='text-muted-foreground text-xs'>
                            {item.unit_of_measure}
                          </p>
                        </div>
                      </div>

                      <div className='bg-background rounded-lg p-3'>
                        <p className='text-muted-foreground text-xs'>
                          Reorder Point
                        </p>
                        <div className='flex items-baseline gap-2'>
                          <p className='text-2xl font-bold'>
                            {item.reorder_point}
                          </p>
                          <p className='text-muted-foreground text-xs'>
                            {item.unit_of_measure}
                          </p>
                        </div>
                      </div>

                      <div className='bg-background rounded-lg p-3'>
                        <p className='text-muted-foreground text-xs'>
                          Reorder Quantity
                        </p>
                        <div className='flex items-baseline gap-2'>
                          <p className='text-2xl font-bold text-blue-600'>
                            {item.reorder_quantity}
                          </p>
                          <p className='text-muted-foreground text-xs'>
                            {item.unit_of_measure}
                          </p>
                        </div>
                      </div>

                      <div className='bg-background rounded-lg p-3'>
                        <p className='text-muted-foreground text-xs'>
                          Shortage
                        </p>
                        <div className='flex items-baseline gap-2'>
                          <p className='text-2xl font-bold text-orange-600'>
                            {item.reorder_point - item.current_stock}
                          </p>
                          <p className='text-muted-foreground text-xs'>
                            {item.unit_of_measure}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Stock Level Bar */}
                    <div className='space-y-2'>
                      <div className='text-muted-foreground flex items-center justify-between text-xs'>
                        <span>Stock Level</span>
                        <span>{stockPercentage}% of reorder point</span>
                      </div>
                      <div className='bg-muted h-2 w-full overflow-hidden rounded-full'>
                        <div
                          className={cn(
                            'h-full transition-all',
                            isCritical && 'bg-red-500',
                            isWarning && 'bg-orange-500'
                          )}
                          style={{
                            width: `${Math.min(stockPercentage, 100)}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className='flex gap-2'>
                      <Button size='sm' variant='default'>
                        <Package className='mr-2 h-4 w-4' />
                        Create Purchase Order
                      </Button>
                      <Button size='sm' variant='outline'>
                        <ExternalLink className='mr-2 h-4 w-4' />
                        View Item Details
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Action Card */}
      <Card className='border-2 border-dashed'>
        <CardContent className='p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='font-semibold'>Bulk Actions</h3>
              <p className='text-muted-foreground text-sm'>
                Generate purchase orders for multiple items at once
              </p>
            </div>
            <div className='flex gap-2'>
              <Button variant='outline'>
                <TrendingDown className='mr-2 h-4 w-4' />
                Export Report
              </Button>
              <Button>
                <Package className='mr-2 h-4 w-4' />
                Create Bulk PO
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
