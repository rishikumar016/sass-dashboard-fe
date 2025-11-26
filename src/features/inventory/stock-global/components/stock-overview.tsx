import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { useApi } from '@/api'
import { Package, TrendingUp, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const route = getRouteApi('/_authenticated/inventory/stock')

export function StockOverview() {
  const { item_id } = route.useSearch()
  const navigate = useNavigate()

  const { useItems, useTotalStock } = useApi()

  // GET ITEMS
  const { data: itemsData } = useItems()

  // GET TOTAL STOCK
  const { data: totalStockData } = useTotalStock(item_id as unknown as number)

  const statCards = [
    {
      title: 'Total Stock',
      value: totalStockData?.data?.total_quantity,
      icon: Package,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
    },

    {
      title: 'Stock Status',
      value:
        (totalStockData?.data?.total_quantity ?? 0) > 0
          ? 'In Stock'
          : 'Out of Stock',
      icon:
        (totalStockData?.data?.total_quantity ?? 0) > 0
          ? TrendingUp
          : AlertCircle,
      color:
        (totalStockData?.data?.total_quantity ?? 0) > 0
          ? 'text-green-600 dark:text-green-400'
          : 'text-red-600 dark:text-red-400',
      bgColor:
        (totalStockData?.data?.total_quantity ?? 0) > 0
          ? 'bg-green-500/10'
          : 'bg-red-500/10',
      badge:
        (totalStockData?.data?.total_quantity ?? 0) === 0
          ? 'Needs Restock'
          : null,
    },
  ]

  const handleItemChange = (item_id: string) => {
    navigate({
      to: '/inventory/stock',
      search: {
        item_id: item_id,
      },
    })
  }

  return (
    <div className='space-y-6'>
      {/* Select item dropdown */}
      <div className='flex items-center justify-start'>
        <Select
          {...(item_id ? { value: item_id } : {})}
          onValueChange={handleItemChange}
          // default value to the first item in the list
          defaultValue={itemsData?.data?.[0]?.id}
        >
          <SelectTrigger className='min-w-48'>
            <SelectValue placeholder='Select item' />
          </SelectTrigger>
          <SelectContent>
            {itemsData?.data
              ?.filter(
                (item): item is typeof item & { id: string } => !!item.id
              )
              .map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>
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
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Stock by Location Table */}
      {/* <Card className='border-2'>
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
                      {((location.quantity / 1) * 100).toFixed(1)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card> */}
    </div>
  )
}
