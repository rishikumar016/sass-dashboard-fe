import { getRouteApi } from '@tanstack/react-router'
import { AlertTriangle, Bell, LayoutDashboard, Package } from 'lucide-react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { BelowReorderPointReport } from './components/below-reorder-point-report'
import { LowStockReport } from './components/low-stock-report'
import { PendingAlertsReport } from './components/pending-alerts-report'
import { ReorderActions } from './components/reorder-actions'
import { ReorderKPICards } from './components/reorder-kpi-cards'

const route = getRouteApi('/_authenticated/inventory/reorder-management')

export function ReorderManagementPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const activeTab = search.tab ?? 'overview'

  const handleTabChange = (value: string) => {
    navigate({
      search: (prev) => ({
        ...prev,
        tab: value as
          | 'overview'
          | 'pending'
          | 'low-stock'
          | 'below-reorder-point',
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
                  Reorder Management
                </h2>
                <p className='text-muted-foreground text-sm'>
                  Monitor stock levels, manage reorder alerts, and automate
                  replenishment.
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
                <LayoutDashboard className='h-4 w-4' />
                Overview
              </TabsTrigger>
              <TabsTrigger value='pending' className='gap-2'>
                <Bell className='h-4 w-4' />
                Pending Alerts
              </TabsTrigger>

              <TabsTrigger value='low-stock' className='gap-2'>
                <Package className='h-4 w-4' />
                Low Stock Report
              </TabsTrigger>
              <TabsTrigger value='below-reorder-point' className='gap-2'>
                <AlertTriangle className='h-4 w-4' />
                Below Reorder Point
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value='overview' className='space-y-4'>
              <ReorderKPICards />
              <ReorderActions />
            </TabsContent>

            {/* Pending Alerts Tab */}
            <TabsContent value='pending' className='space-y-4'>
              <PendingAlertsReport />
            </TabsContent>

            {/* Low Stock Report Tab */}
            <TabsContent value='low-stock' className='space-y-4'>
              <LowStockReport />
            </TabsContent>

            {/* Below Reorder Point Tab */}
            <TabsContent value='below-reorder-point' className='space-y-4'>
              <BelowReorderPointReport />
            </TabsContent>
          </Tabs>
        </div>
      </Main>
    </>
  )
}
