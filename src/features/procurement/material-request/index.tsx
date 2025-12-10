import z from 'zod'
import { getRouteApi } from '@tanstack/react-router'
import { materialRequestSchema } from '@/routes/_authenticated/procurement/material-request'
import { AlertTriangle, Bell, LayoutDashboard, Package } from 'lucide-react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { MaterialRequestOverview } from './components/material-request-overview'
import { ListMaterialRequest } from './components/table/list-material-request'
import { MaterialRequestPrimaryButtons } from './components/table/material-request-primary-buttons'
import { MyListMaterialRequest } from './components/table/my-list-material-request'
import { PendingMaterialRequest } from './components/table/pending-material-request'
import { UrgentMaterialRequest } from './components/table/urgent-material-request'

const route = getRouteApi('/_authenticated/procurement/material-request/')

export function MaterialRequests() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  type TabValue = z.infer<typeof materialRequestSchema>['tab']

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
          {/* Page Header */}
          <div>
            <div className='flex items-start justify-between'>
              <div>
                <h2 className='text-3xl font-bold tracking-tight'>
                  Procurement Management
                </h2>
                <p className='text-muted-foreground text-sm'>
                  Manage material requests, track inventory levels, and automate
                  procurement workflows.
                </p>
              </div>
              <MaterialRequestPrimaryButtons />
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
              <TabsTrigger value='list' className='gap-2'>
                <Bell className='h-4 w-4' />
                List of Requests
              </TabsTrigger>

              <TabsTrigger value='my-requests' className='gap-2'>
                <Package className='h-4 w-4' />
                My Requests
              </TabsTrigger>
              <TabsTrigger value='pending-requests' className='gap-2'>
                <AlertTriangle className='h-4 w-4' />
                Pending Requests
              </TabsTrigger>

              <TabsTrigger value='urgent-requests' className='gap-2'>
                <AlertTriangle className='h-4 w-4' />
                Urgent Requests
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value='overview' className='space-y-4'>
              <MaterialRequestOverview />
            </TabsContent>

            {/* List of Requests Tab */}
            <TabsContent value='list' className='space-y-4'>
              <ListMaterialRequest />
            </TabsContent>

            {/* My Material Requests Tab */}
            <TabsContent value='my-requests' className='space-y-4'>
              <MyListMaterialRequest />
            </TabsContent>

            {/* Pending Material Requests Tab */}
            <TabsContent value='pending-requests' className='space-y-4'>
              <PendingMaterialRequest />
            </TabsContent>

            {/* Urgent Material Requests Tab */}
            <TabsContent value='urgent-requests' className='space-y-4'>
              <UrgentMaterialRequest />
            </TabsContent>
          </Tabs>
        </div>
      </Main>
    </>
  )
}
