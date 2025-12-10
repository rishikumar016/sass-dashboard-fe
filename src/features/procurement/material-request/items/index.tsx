import { useMemo } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import {
  ModelsItem,
  ModelsMaterialRequest,
  ModelsMaterialRequestItem,
} from 'client'

import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { MaterialRequestItemsPrimaryButtons } from './components/items-primary-buttons'
import { ItemsTable } from './components/items-table'

const route = getRouteApi(
  '/_authenticated/procurement/material-request/$id/items/'
)

export function MaterialRequestItems() {
  const { id } = route.useParams()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const { useMaterialRequestItemsById } = useApi()
  const {
    data: materialRequestItemsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useMaterialRequestItemsById(id ?? '')

  const items: ModelsMaterialRequestItem[] =
    (materialRequestItemsData?.data as ModelsMaterialRequest)?.items ?? []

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

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen message='Loading items...' className='min-h-[60vh]' />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load items'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Material Request Items list for{' '}
                  {(materialRequestItemsData?.data as ModelsMaterialRequest)
                    ?.title ?? ''}
                </h2>
                <p className='text-muted-foreground'>
                  Manage the items for the material request here.
                </p>
              </div>
              <MaterialRequestItemsPrimaryButtons />
            </div>
            <ItemsTable data={items} search={search} navigate={navigate} />
          </>
        )}
      </Main>
    </>
  )
}
