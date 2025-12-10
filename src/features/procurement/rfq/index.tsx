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
import { RFQOverview } from './components/overview'
import { PendingAlertsReport } from './components/pending-alerts-report'
import { ReorderActions } from './components/reorder-actions'
import { ReorderKPICards } from './components/reorder-kpi-cards'
import { RfqPrimaryButtons } from './components/rfq-primary-buttons'
import { PendingRfq } from './table/rfq-list'

const route = getRouteApi('/_authenticated/procurement/rfqs/')

export function RFQPage() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const activeTab = search.tab ?? 'overview'

  const handleTabChange = (value: string) => {
    navigate({
      search: (prev) => ({
        ...prev,
        tab: value as 'overview' | 'rfq-list',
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
                  RFQs Management
                </h2>
                <p className='text-muted-foreground text-sm'>
                  Create, manage, and evaluate RFQs for procurement.
                </p>
              </div>
              <RfqPrimaryButtons />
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
              <TabsTrigger value='rfq-list' className='gap-2'>
                <Bell className='h-4 w-4' />
                RFQs List
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value='overview' className='space-y-4'>
              <RFQOverview />

              <h1>RFQs Overview</h1>
            </TabsContent>

            {/* RFQ List Tab */}
            <TabsContent value='rfq-list' className='space-y-4'>
              <PendingRfq />
            </TabsContent>
          </Tabs>
        </div>
      </Main>
    </>
  )
}
