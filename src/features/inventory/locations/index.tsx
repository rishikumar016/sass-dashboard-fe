import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsLocation } from '@varaha-erp/typescript-sdk'
import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { LocationsPrimaryButtons } from './components/locations-primary-buttons'
import { LocationsTable } from './components/locations-table'

const route = getRouteApi('/_authenticated/inventory/locations')

export function Locations() {
  const { useLocations } = useApi()
  const {
    data: locationsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useLocations()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const locations: ModelsLocation[] = Array.isArray(locationsData?.data)
    ? (locationsData.data as ModelsLocation[])
    : []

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
          <LoadingScreen message='Loading users...' className='min-h-[60vh]' />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load users'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Location List
                </h2>
                <p className='text-muted-foreground'>
                  Manage your locations here.
                </p>
              </div>
              <LocationsPrimaryButtons />
            </div>
            <LocationsTable
              data={locations}
              search={search}
              navigate={navigate}
              view={search.view ?? 'list'}
            />
          </>
        )}
      </Main>
    </>
  )
}
