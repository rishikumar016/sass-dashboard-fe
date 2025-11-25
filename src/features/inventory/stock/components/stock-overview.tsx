import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import {
  getInventoryStockTotalOptions,
  getInventoryStockTotalQueryKey,
} from 'client/@tanstack/react-query.gen'
import {
  Package,
  MapPin,
  TrendingUp,
  AlertCircle,
  Warehouse,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const route = getRouteApi('/_authenticated/inventory/items/$id/stock')

export function StockOverview() {
  const { id } = route.useParams()
  const { useLocations } = useApi()

  const { data: totalStockData } = useQuery({
    ...getInventoryStockTotalOptions({
      query: {
        item_id: id as unknown as number,
      },
    }),
    queryKey: getInventoryStockTotalQueryKey({
      query: {
        item_id: id as unknown as number,
      },
    }),
  })
  const { data: locationsData, isLoading: isLoadingLocations } = useLocations()

  const isLoading = isLoadingLocations

  if (isLoading) {
    return (
      <div className='space-y-6'>
        <div className='grid gap-6 md:grid-cols-3'>
          {[...Array(3)].map((_, i) => (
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
        <Card>
          <CardHeader>
            <Skeleton className='h-6 w-48' />
          </CardHeader>
          <CardContent>
            <Skeleton className='h-64 w-full' />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Parse stock data - it's a map of location_id -> quantity
  const stockByLocation = totalStockData?.data?.data || {}
  const locations = Array.isArray(locationsData?.data) ? locationsData.data : []

  const locationsWithStock = Object.keys(stockByLocation).length
  const totalLocations = locations.length

  // Create location stock data
  const locationStockData = locations
    .map((location: any) => ({
      id: location.id,
      name: location.name,
      code: location.code,
      type: location.location_type,
      quantity: stockByLocation[location.id] || 0,
    }))
    .filter((loc) => loc.quantity > 0)
    .sort((a, b) => b.quantity - a.quantity)

  const statCards = [
    {
      title: 'Total Stock',
      value: totalStockData?.data?.total_quantity.toLocaleString(),
      icon: Package,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Locations with Stock',
      value: `${locationsWithStock} / ${totalLocations}`,
      icon: MapPin,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Stock Status',
      value:
        totalStockData?.data?.total_quantity > 0 ? 'In Stock' : 'Out of Stock',
      icon: totalStockData?.data?.total_quantity > 0 ? TrendingUp : AlertCircle,
      color:
        totalStockData?.data?.total_quantity > 0
          ? 'text-green-600 dark:text-green-400'
          : 'text-red-600 dark:text-red-400',
      bgColor: totalStockData?.data?.total_quantity > 0 ? 'bg-green-500/10' : 'bg-red-500/10',
      badge: totalStockData?.data?.total_quantity === 0 ? 'Needs Restock' : null,
    },
  ]

  return (
    <div className='space-y-6'>
      {/* Summary Cards */}
      <div className='grid gap-6 md:grid-cols-3'>
        {statCards.map((stat) => (
          <Card
            key={stat.title}
            className='hover:border-primary/50 border-2 transition-all hover:shadow-md'
          >
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-muted-foreground text-sm font-medium'>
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
                  <Badge
                    variant='outline'
                    className='border-red-500/30 text-xs'
                  >
                    {stat.badge}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Stock by Location Table */}
      <Card className='border-2'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Warehouse className='h-5 w-5' />
            Stock by Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          {locationStockData.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-12 text-center'>
              <Package className='text-muted-foreground/50 mb-4 h-12 w-12' />
              <h3 className='text-lg font-semibold'>No Stock Available</h3>
              <p className='text-muted-foreground text-sm'>
                This item has no stock in any location
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Location</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className='text-right'>Quantity</TableHead>
                  <TableHead className='text-right'>% of Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {locationStockData.map((location) => (
                  <TableRow key={location.id}>
                    <TableCell className='font-medium'>
                      <div className='flex items-center gap-2'>
                        <MapPin className='text-muted-foreground h-4 w-4' />
                        {location.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline'>{location.code}</Badge>
                    </TableCell>
                    <TableCell className='capitalize'>
                      {location.type?.replace('_', ' ').toLowerCase()}
                    </TableCell>
                    <TableCell className='text-right font-semibold'>
                      {location.quantity.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-muted-foreground text-right'>
                      {((location.quantity / totalQuantity) * 100).toFixed(1)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
