import { z } from 'zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { zServicesCreateRfqItemDto } from 'client/zod.gen'

import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { RfqItemsPrimaryButtons } from './components/items-primary-buttons'
import { ItemsTable } from './components/items-table'

const route = getRouteApi('/_authenticated/procurement/rfqs/$id/items/')

export function RfqItems() {
  const { id } = route.useParams()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const { useGetRfqById } = useApi()
  const {
    data: rfqData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetRfqById(id ?? '')

  const items: z.infer<typeof zServicesCreateRfqItemDto>[] =
    // @ts-ignore
    Array.isArray(rfqData?.data.items) ? rfqData?.data.items : []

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
                  {/* @ts-ignore */}
                  RFQ Items list for {rfqData?.data?.title ?? ''}
                </h2>
                <p className='text-muted-foreground'>
                  Manage the items for the RFQ here.
                </p>
              </div>

              {/* @ts-ignore */}
              {rfqData?.data?.status === 'DRAFT' && <RfqItemsPrimaryButtons />}
            </div>
            <ItemsTable data={items} search={search} navigate={navigate} />
          </>
        )}
      </Main>
    </>
  )
}
