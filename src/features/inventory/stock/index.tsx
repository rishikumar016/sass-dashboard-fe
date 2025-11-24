import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import {
  getInventoryStockTotalOptions,
  getInventoryStockTotalQueryKey,
} from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
import {
  Package,
  ArrowLeftRight,
  Edit3,
  History,
  AlertTriangle,
} from 'lucide-react'
import { AuthenticatedClient } from '@/lib/api-client'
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
import { StockOverview } from './components/stock-overview'
import { StockTransfer } from './components/stock-transfer'

const route = getRouteApi('/_authenticated/inventory/items/$id/stock')

export function StockManagement() {
  const { id } = route.useParams()

  const { data: totalStock } = useQuery({
    ...getInventoryStockTotalOptions({
      client: AuthenticatedClient(),
      query: {
        item_id: id,
      },
    }),
    queryKey: getInventoryStockTotalQueryKey({
      query: {
        item_id: id,
      },
    }),
  })

  console.log(totalStock)

  const [activeTab, setActiveTab] = useState('overview')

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
          {/* Page Header */}
          <div>
            <h2 className='text-3xl font-bold tracking-tight'>
              Stock Management
            </h2>
            <p className='text-muted-foreground'>
              Manage stock movements, transfers, and adjustments
            </p>
          </div>

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className='space-y-6'
          >
            <TabsList className='grid w-full grid-cols-5'>
              <TabsTrigger value='overview' className='gap-2'>
                <Package className='h-4 w-4' />
                Overview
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
