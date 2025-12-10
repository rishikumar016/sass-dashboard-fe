import { z } from 'zod'
import { getRouteApi } from '@tanstack/react-router'
import { stockSchema } from '@/routes/_authenticated/inventory/stock'
import {
  ArrowLeftRight,
  Edit3,
  History,
  Layers,
  Package,
  TrendingUp,
} from 'lucide-react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

// import { LowStockReport } from './components/low-stock-report'
import { StockAdjustment } from './components/stock-adjustment'
import { StockCurrent } from './components/stock-current'
import { StockHistory } from './components/stock-history'
import { StockMovement } from './components/stock-movement'
import { StockOverview } from './components/stock-overview'
import { StockTransfer } from './components/stock-transfer'

const route = getRouteApi('/_authenticated/inventory/stock')

export function StockManagement() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  type TabValue = z.infer<typeof stockSchema>['tab']

  const activeTab: TabValue = search.tab ?? 'overview'

  const handleTabChange = (value: string) => {
    navigate({
      search: (prev) => ({
        ...prev,
        tab: value as TabValue,
      }),
    })
  }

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
                <p className='text-muted-foreground text-sm'>
                  View and manage all stock items across all locations.
                </p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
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
              <TabsTrigger value='current' className='gap-2'>
                <Layers className='h-4 w-4' />
                Current
              </TabsTrigger>
              {/* <TabsTrigger value='alerts' className='gap-2'>
                <AlertTriangle className='h-4 w-4' />
                Alerts
              </TabsTrigger> */}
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

            <TabsContent value='current' className='space-y-4'>
              <StockCurrent />
            </TabsContent>

            {/* <TabsContent value='alerts' className='space-y-4'>
              <LowStockReport />
            </TabsContent> */}
          </Tabs>
        </div>
      </Main>
    </>
  )
}
