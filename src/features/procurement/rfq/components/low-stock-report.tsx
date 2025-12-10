import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ServicesLowStockItem } from 'client'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { ReorderItemsTable } from './table/low-stock-table'

const route = getRouteApi('/_authenticated/inventory/reorder-management')

export function LowStockReport() {
  const { useLowStockReport } = useApi()
  const {
    data: lowStockReportData,
    isLoading,
    isError,
    error,
    refetch,
  } = useLowStockReport()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const lowStockReport: ServicesLowStockItem[] = Array.isArray(
    lowStockReportData?.data
  )
    ? (lowStockReportData.data as ServicesLowStockItem[])
    : []

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading low stock items...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load low stock items'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Low Stock Items
                </h2>
                <p className='text-muted-foreground'>
                  Items below reorder point that need attention.
                </p>
              </div>
            </div>
            <ReorderItemsTable
              data={lowStockReport}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
