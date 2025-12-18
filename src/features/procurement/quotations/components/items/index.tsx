import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsPurchaseOrderLine } from 'client'

import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { PurchaseOrderLinesPrimaryButtons } from './components/items-primary-buttons'
import { PurchaseOrderLinesTable } from './components/items-table'

const route = getRouteApi(
  '/_authenticated/procurement/purchase-orders/$id/lines/'
)

export function PurchaseOrderItems() {
  const { id } = route.useParams()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const { useGetPurchaseOrderById } = useApi()
  const {
    data: purchaseOrderData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPurchaseOrderById(id ?? '')

  const purchaseOrderLines: ModelsPurchaseOrderLine[] = Array.isArray(
    purchaseOrderData?.data?.lines
  )
    ? purchaseOrderData?.data?.lines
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
                  Purchase Order Lines list for{' '}
                  {purchaseOrderData?.data?.po_number}
                </h2>
                <p className='text-muted-foreground'>
                  Manage the lines for the Purchase Order here.
                </p>
              </div>

              {/* @ts-ignore */}
              {purchaseOrderData?.data?.status === 'DRAFT' && (
                <PurchaseOrderLinesPrimaryButtons />
              )}
            </div>

            <PurchaseOrderLinesTable
              data={purchaseOrderLines}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
