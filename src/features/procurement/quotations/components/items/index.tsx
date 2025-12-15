import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsQuotationItem } from 'client'

import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { QuotationItemsPrimaryButtons } from './components/items-primary-buttons'
import { ItemsTable } from './components/items-table'

const route = getRouteApi('/_authenticated/procurement/quotations/$id/items/')

export function QuotationItems() {
  const { id } = route.useParams()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const { useGetQuotationById } = useApi()
  const {
    data: quotationData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetQuotationById(id ?? '')

  const quotationItems: ModelsQuotationItem[] = Array.isArray(
    quotationData?.data?.items
  )
    ? quotationData?.data?.items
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
                  Quotation Items list for{' '}
                  {quotationData?.data?.quotation_number}
                </h2>
                <p className='text-muted-foreground'>
                  Manage the items for the Quotation here.
                </p>
              </div>

              {/* @ts-ignore */}
              {quotationData?.data?.status === 'DRAFT' && (
                <QuotationItemsPrimaryButtons />
              )}
            </div>

            <ItemsTable
              data={quotationItems}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
