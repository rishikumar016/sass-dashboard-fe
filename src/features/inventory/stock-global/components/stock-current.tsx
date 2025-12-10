import { useState } from 'react'
import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { useApi } from '@/api'
import { AlertCircle, Package, TrendingUp } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const route = getRouteApi('/_authenticated/inventory/stock')

export function StockCurrent() {
  const { item_id } = route.useSearch()
  const { useItems, useCurrentStock, useLocations } = useApi()
  const [selectedLocationId, setSelectedLocationId] = useState<string>('')

  const navigate = useNavigate()
  // GET ITEMS
  const { data: itemsData } = useItems()

  // GET LOCATIONS
  const { data: locationsData } = useLocations()
  const locations = Array.isArray(locationsData?.data) ? locationsData.data : []

  // GET CURRENT STOCK (pass location_id if selected)
  const { data: CurrentStockData } = useCurrentStock(
    item_id,
    selectedLocationId || undefined
  )

  const statCards = [
    {
      title: 'Current Stock',
      value: CurrentStockData?.data?.quantity,
      icon: Package,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
    },

    {
      title: 'Stock Status',
      value:
        (CurrentStockData?.data?.quantity ?? 0) > 0
          ? 'In Stock'
          : 'Out of Stock',
      icon:
        (CurrentStockData?.data?.quantity ?? 0) > 0 ? TrendingUp : AlertCircle,
      color:
        (CurrentStockData?.data?.quantity ?? 0) > 0
          ? 'text-green-600 dark:text-green-400'
          : 'text-red-600 dark:text-red-400',
      bgColor:
        (CurrentStockData?.data?.quantity ?? 0) > 0
          ? 'bg-green-500/10'
          : 'bg-red-500/10',
      badge:
        (CurrentStockData?.data?.quantity ?? 0) === 0 ? 'Needs Restock' : null,
    },
  ]

  const handleItemChange = (item_id: string) => {
    navigate({
      to: '/inventory/stock',
      search: (prev) => ({
        ...prev,
        item_id: item_id,
        tab: 'current',
      }),
    })
  }

  return (
    <div className='space-y-6'>
      {/* Select item and location dropdowns */}
      <div className='flex items-center gap-4'>
        <Select onValueChange={handleItemChange} value={item_id || ''}>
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

        <Select
          onValueChange={setSelectedLocationId}
          value={selectedLocationId}
        >
          <SelectTrigger className='min-w-48'>
            <SelectValue placeholder='All Locations' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Locations</SelectItem>
            {locations.map((location: any) => (
              <SelectItem key={location.id} value={location.id}>
                {location.name}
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
    </div>
  )
}
