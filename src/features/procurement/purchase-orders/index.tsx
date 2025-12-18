import { getRouteApi } from '@tanstack/react-router'
import { AlertTriangle, Bell, LayoutDashboard, Package } from 'lucide-react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { PurchaseOrderOverview } from './components/overview'
import { PurchaseOrderPrimaryButtons } from './components/po-primary-buttons'
import { PurchaseOrderList } from './table/po-list'

const route = getRouteApi('/_authenticated/procurement/purchase-orders/')

export function PurchaseOrdersPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const activeTab = search.tab ?? 'overview'

  const handleTabChange = (value: string) => {
    navigate({
      search: (prev) => ({
        ...prev,
        tab: value as 'overview' | 'purchase-order-list',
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
          {/* Page Header */}
          <div>
            <div className='flex items-start justify-between'>
              <div>
                <h2 className='text-3xl font-bold tracking-tight'>
                  Purchase Orders Management
                </h2>
                <p className='text-muted-foreground text-sm'>
                  Create, manage, and evaluate Purchase Orders for procurement.
                </p>
              </div>
              <PurchaseOrderPrimaryButtons />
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
                <LayoutDashboard className='h-4 w-4' />
                Overview
              </TabsTrigger>
              <TabsTrigger value='purchase-order-list' className='gap-2'>
                <Bell className='h-4 w-4' />
                POs List
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value='overview' className='space-y-4'>
              <PurchaseOrderOverview />
            </TabsContent>

            {/* Purchase Order List Tab */}
            <TabsContent value='purchase-order-list' className='space-y-4'>
              <PurchaseOrderList />
            </TabsContent>
          </Tabs>
        </div>
      </Main>
    </>
  )
}
