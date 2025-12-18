import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ServicesReorderCheckResult } from 'client'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { BelowReorderPointTable } from './table/below-reorder-point-table'

const route = getRouteApi('/_authenticated/inventory/reorder-management')

export function BelowReorderPointReport() {
  const { useReorderCheck } = useApi()
  const {
    data: reorderCheckData,
    isLoading,
    isError,
    error,
    refetch,
  } = useReorderCheck()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const reorderCheckResults: ServicesReorderCheckResult[] = Array.isArray(
    reorderCheckData?.data
  )
    ? (reorderCheckData.data as ServicesReorderCheckResult[])
    : []

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading items below reorder point...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={
              error?.message || 'Failed to load items below reorder point'
            }
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Items Below Reorder Point
                </h2>
                <p className='text-muted-foreground'>
                  Items below reorder point that need reordering.
                </p>
              </div>
            </div>
            <BelowReorderPointTable
              data={reorderCheckResults}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
