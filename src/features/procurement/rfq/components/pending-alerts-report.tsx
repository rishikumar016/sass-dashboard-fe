import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsReorderAlert } from 'client'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { PendingAlertsTable } from './table/pending-alerts-table'

const route = getRouteApi('/_authenticated/inventory/reorder-management')

export function PendingAlertsReport() {
  const { usePendingReorderAlerts } = useApi()
  const {
    data: pendingAlertsData,
    isLoading,
    isError,
    error,
    refetch,
  } = usePendingReorderAlerts()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const pendingAlerts: ModelsReorderAlert[] = Array.isArray(
    pendingAlertsData?.data
  )
    ? (pendingAlertsData.data as ModelsReorderAlert[])
    : []

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading pending alerts...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load pending alerts'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Pending Reorder Alerts
                </h2>
                <p className='text-muted-foreground'>
                  Active alerts for items that need reordering.
                </p>
              </div>
            </div>
            <PendingAlertsTable
              data={pendingAlerts}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
