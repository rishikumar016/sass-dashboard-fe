import { useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  CheckCircle,
  FileText,
  TrendingDown,
  TrendingUp,
  Package,
  MapPin,
  Clock,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react'
import { AlertDetailData, AlertPriority } from '../types'
import { cn } from '@/lib/utils'

interface AlertDetailDrawerProps {
  alert: AlertDetailData | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onResolve?: (id: string) => void
  onCreateMaterialRequest?: (alert: AlertDetailData) => void
  onCreatePurchaseOrder?: (alert: AlertDetailData) => void
}

const priorityConfig: Record<
  AlertPriority,
  { label: string; className: string }
> = {
  critical: {
    label: 'Critical',
    className: 'bg-red-500/10 text-red-600 hover:bg-red-500/20',
  },
  high: {
    label: 'High',
    className: 'bg-orange-500/10 text-orange-600 hover:bg-orange-500/20',
  },
  medium: {
    label: 'Medium',
    className: 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20',
  },
  low: {
    label: 'Low',
    className: 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20',
  },
}

export function AlertDetailDrawer({
  alert,
  open,
  onOpenChange,
  onResolve,
  onCreateMaterialRequest,
  onCreatePurchaseOrder,
}: AlertDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState('overview')

  if (!alert) return null

  const priorityInfo = priorityConfig[alert.priority]

  // Calculate stock health percentage
  const stockHealthPercentage = Math.round(
    (alert.current_stock / alert.reorder_point) * 100
  )

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='w-full overflow-y-auto sm:max-w-2xl'>
        <SheetHeader>
          <div className='flex items-start justify-between'>
            <div className='space-y-1'>
              <SheetTitle className='text-2xl'>{alert.item_name}</SheetTitle>
              <SheetDescription>
                SKU: {alert.item_sku} • {alert.item_category || 'Uncategorized'}
              </SheetDescription>
            </div>
            <Badge className={priorityInfo.className}>{priorityInfo.label}</Badge>
          </div>
        </SheetHeader>

        <div className='mt-6 space-y-6'>
          {/* Quick Stats */}
          <div className='grid grid-cols-2 gap-4'>
            <Card>
              <CardContent className='pt-6'>
                <div className='text-center'>
                  <div className='text-2xl font-bold text-red-600'>
                    {alert.current_stock}
                  </div>
                  <div className='text-xs text-muted-foreground'>Current Stock</div>
                  <div className='mt-2 h-2 w-full overflow-hidden rounded-full bg-muted'>
                    <div
                      className={cn(
                        'h-full transition-all',
                        stockHealthPercentage < 50
                          ? 'bg-red-500'
                          : stockHealthPercentage < 100
                            ? 'bg-orange-500'
                            : 'bg-green-500'
                      )}
                      style={{ width: `${Math.min(stockHealthPercentage, 100)}%` }}
                    />
                  </div>
                  <div className='mt-1 text-xs text-muted-foreground'>
                    {stockHealthPercentage}% of reorder point
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className='pt-6'>
                <div className='text-center'>
                  <div className='text-2xl font-bold text-orange-600'>
                    -{alert.shortage}
                  </div>
                  <div className='text-xs text-muted-foreground'>Shortage</div>
                  <div className='mt-2 flex items-center justify-center gap-2'>
                    <ArrowRight className='h-4 w-4 text-muted-foreground' />
                    <span className='text-sm font-medium text-green-600'>
                      +{alert.recommended_quantity}
                    </span>
                  </div>
                  <div className='mt-1 text-xs text-muted-foreground'>
                    Recommended to order
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Key Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className='text-base'>Key Metrics</CardTitle>
            </CardHeader>
            <CardContent className='grid grid-cols-3 gap-4'>
              <div>
                <div className='text-sm text-muted-foreground'>Reorder Point</div>
                <div className='text-2xl font-bold'>{alert.reorder_point}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Safety Stock</div>
                <div className='text-2xl font-bold'>{alert.safety_stock}</div>
              </div>
              <div>
                <div className='text-sm text-muted-foreground'>Lead Time</div>
                <div className='text-2xl font-bold'>{alert.lead_time_days}d</div>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Detailed Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className='grid w-full grid-cols-3'>
              <TabsTrigger value='overview'>Overview</TabsTrigger>
              <TabsTrigger value='locations'>Locations</TabsTrigger>
              <TabsTrigger value='movements'>Movements</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value='overview' className='space-y-4'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-base'>
                    <TrendingDown className='h-4 w-4' />
                    Stock Trend (Last 30 Days)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width='100%' height={200}>
                    <AreaChart data={alert.stock_trend}>
                      <CartesianGrid strokeDasharray='3 3' />
                      <XAxis
                        dataKey='date'
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => {
                          const date = new Date(value)
                          return `${date.getMonth() + 1}/${date.getDate()}`
                        }}
                      />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        labelFormatter={(value) => {
                          return new Date(value).toLocaleDateString()
                        }}
                      />
                      <Area
                        type='monotone'
                        dataKey='quantity'
                        stroke='#f97316'
                        fill='#f97316'
                        fillOpacity={0.3}
                      />
                      {/* Reorder point line */}
                      <Line
                        type='monotone'
                        dataKey={() => alert.reorder_point}
                        stroke='#ef4444'
                        strokeDasharray='5 5'
                        dot={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                  <div className='mt-2 flex items-center justify-center gap-4 text-xs text-muted-foreground'>
                    <div className='flex items-center gap-1'>
                      <div className='h-3 w-3 rounded bg-orange-500' />
                      Stock Level
                    </div>
                    <div className='flex items-center gap-1'>
                      <div className='h-0.5 w-6 border-t-2 border-dashed border-red-500' />
                      Reorder Point
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notes and History */}
              {alert.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className='text-base'>Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className='text-sm text-muted-foreground'>{alert.notes}</p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent className='pt-6'>
                  <div className='space-y-2 text-sm'>
                    <div className='flex justify-between'>
                      <span className='text-muted-foreground'>Alert Created:</span>
                      <span className='font-medium'>
                        {new Date(alert.created_at).toLocaleString()}
                      </span>
                    </div>
                    {alert.resolved_at && (
                      <>
                        <div className='flex justify-between'>
                          <span className='text-muted-foreground'>
                            Resolved At:
                          </span>
                          <span className='font-medium'>
                            {new Date(alert.resolved_at).toLocaleString()}
                          </span>
                        </div>
                        {alert.resolved_by && (
                          <div className='flex justify-between'>
                            <span className='text-muted-foreground'>
                              Resolved By:
                            </span>
                            <span className='font-medium'>{alert.resolved_by}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Locations Tab */}
            <TabsContent value='locations' className='space-y-4'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-base'>
                    <MapPin className='h-4 w-4' />
                    Stock by Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {alert.location_breakdown.length === 0 ? (
                    <div className='py-8 text-center'>
                      <Package className='mx-auto h-12 w-12 text-muted-foreground/50' />
                      <p className='mt-2 text-sm text-muted-foreground'>
                        No location data available
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Location</TableHead>
                          <TableHead className='text-right'>Quantity</TableHead>
                          <TableHead className='text-right'>% of Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {alert.location_breakdown.map((location) => (
                          <TableRow key={location.location_id}>
                            <TableCell className='font-medium'>
                              {location.location_name}
                            </TableCell>
                            <TableCell className='text-right'>
                              {location.quantity}
                            </TableCell>
                            <TableCell className='text-right'>
                              <Badge variant='secondary'>
                                {location.percentage.toFixed(1)}%
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Movements Tab */}
            <TabsContent value='movements' className='space-y-4'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-base'>
                    <Clock className='h-4 w-4' />
                    Recent Stock Movements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {alert.recent_movements.length === 0 ? (
                    <div className='py-8 text-center'>
                      <TrendingUp className='mx-auto h-12 w-12 text-muted-foreground/50' />
                      <p className='mt-2 text-sm text-muted-foreground'>
                        No recent movements
                      </p>
                    </div>
                  ) : (
                    <div className='space-y-3'>
                      {alert.recent_movements.map((movement) => (
                        <div
                          key={movement.id}
                          className='flex items-center justify-between rounded-lg border p-3'
                        >
                          <div className='flex items-center gap-3'>
                            <div
                              className={cn(
                                'rounded-full p-2',
                                movement.type === 'in'
                                  ? 'bg-green-500/10'
                                  : 'bg-red-500/10'
                              )}
                            >
                              {movement.type === 'in' ? (
                                <TrendingUp className='h-4 w-4 text-green-600' />
                              ) : (
                                <TrendingDown className='h-4 w-4 text-red-600' />
                              )}
                            </div>
                            <div>
                              <div className='font-medium capitalize'>
                                {movement.type}
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                {new Date(movement.date).toLocaleDateString()}
                                {movement.reference && ` • ${movement.reference}`}
                              </div>
                              {movement.notes && (
                                <div className='text-xs text-muted-foreground'>
                                  {movement.notes}
                                </div>
                              )}
                            </div>
                          </div>
                          <div
                            className={cn(
                              'text-lg font-bold',
                              movement.type === 'in'
                                ? 'text-green-600'
                                : 'text-red-600'
                            )}
                          >
                            {movement.type === 'in' ? '+' : '-'}
                            {movement.quantity}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <Separator />

          {/* Action Buttons */}
          <div className='space-y-2'>
            <div className='grid grid-cols-2 gap-2'>
              <Button
                className='w-full'
                variant='default'
                onClick={() => onCreatePurchaseOrder?.(alert)}
              >
                <FileText className='mr-2 h-4 w-4' />
                Generate PO
              </Button>
              <Button
                className='w-full'
                variant='outline'
                onClick={() => onCreateMaterialRequest?.(alert)}
              >
                <FileText className='mr-2 h-4 w-4' />
                Create Request
              </Button>
            </div>
            {alert.status !== 'resolved' && (
              <Button
                className='w-full'
                variant='secondary'
                onClick={() => onResolve?.(alert.id)}
              >
                <CheckCircle className='mr-2 h-4 w-4' />
                Mark as Resolved
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
