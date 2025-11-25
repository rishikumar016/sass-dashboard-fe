import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import {
  getInventoryStockTotalOptions,
  getInventoryStockTotalQueryKey,
} from 'client/@tanstack/react-query.gen'
import {
  Package,
  ArrowLeftRight,
  Edit3,
  History,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { LowStockReport } from './components/low-stock-report'
import { StockAdjustment } from './components/stock-adjustment'
import { StockHistory } from './components/stock-history'
import { StockMovement } from './components/stock-movement'
import { StockOverview } from './components/stock-overview'
import { StockTransfer } from './components/stock-transfer'

const route = getRouteApi('/_authenticated/inventory/items/$id/stock')

export function StockManagement() {
  const { id } = route.useParams()
  const { useItem, useTotalStock } = useApi()

  const { data: itemData, isLoading: isLoadingItem } = useItem(id)
  const { data: totalStockData, isLoading: isLoadingStock } = useQuery({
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

  const [activeTab, setActiveTab] = useState('overview')

  console.log(totalStockData)

  const item = itemData?.data

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='space-y-6'>
          {/* Page Header with Item Info */}
          <div>
            <div className='flex items-start justify-between'>
              <div>
                <h2 className='text-3xl font-bold tracking-tight'>
                  Stock Management
                </h2>
                {isLoadingItem ? (
                  <div className='mt-2 space-y-2'>
                    <Skeleton className='h-4 w-64' />
                    <Skeleton className='h-4 w-48' />
                  </div>
                ) : item ? (
                  <div className='mt-2 flex flex-col gap-2'>
                    <div className='flex items-center gap-2'>
                      <span className='text-lg font-semibold'>{item.name}</span>
                      <Badge variant='outline'>{item.sku}</Badge>
                      <Badge variant='secondary' className='capitalize'>
                        {item.item_type?.replace('_', ' ').toLowerCase()}
                      </Badge>
                    </div>
                    {item.description && (
                      <p className='text-muted-foreground text-sm'>
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null}
              </div>
              {!isLoadingStock && (
                <div className='text-right'>
                  <div className='text-muted-foreground text-sm'>
                    Total Stock
                  </div>
                  <div className='text-3xl font-bold'>
                    {totalStockData?.data?.total_quantity}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className='space-y-6'
          >
            <TabsList className='grid w-full grid-cols-6'>
              <TabsTrigger value='overview' className='gap-2'>
                <Package className='h-4 w-4' />
                Overview
              </TabsTrigger>
              <TabsTrigger value='movement' className='gap-2'>
                <TrendingUp className='h-4 w-4' />
                Movement
              </TabsTrigger>
              <TabsTrigger value='transfer' className='gap-2'>
                <ArrowLeftRight className='h-4 w-4' />
                Transfer
              </TabsTrigger>
              <TabsTrigger value='adjustment' className='gap-2'>
                <Edit3 className='h-4 w-4' />
                Adjustment
              </TabsTrigger>
              <TabsTrigger value='history' className='gap-2'>
                <History className='h-4 w-4' />
                History
              </TabsTrigger>
              <TabsTrigger value='alerts' className='gap-2'>
                <AlertTriangle className='h-4 w-4' />
                Alerts
              </TabsTrigger>
            </TabsList>

            <TabsContent value='overview' className='space-y-4'>
              <StockOverview />
            </TabsContent>

            <TabsContent value='movement' className='space-y-4'>
              <StockMovement />
            </TabsContent>

            <TabsContent value='transfer' className='space-y-4'>
              <StockTransfer />
            </TabsContent>

            <TabsContent value='adjustment' className='space-y-4'>
              <StockAdjustment />
            </TabsContent>

            <TabsContent value='history' className='space-y-4'>
              <StockHistory />
            </TabsContent>

            <TabsContent value='alerts' className='space-y-4'>
              <LowStockReport />
            </TabsContent>
          </Tabs>
        </div>
      </Main>
    </>
  )
}
