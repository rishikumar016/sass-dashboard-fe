import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsMaterialRequest } from 'client'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { PendingMaterialRequestTable } from './pending-material-request-table'

const route = getRouteApi('/_authenticated/procurement/material-request/')

export function PendingMaterialRequest() {
  const { usePendingMaterialRequests } = useApi()
  const {
    data: pendingMaterialRequestsData,
    isLoading,
    isError,
    error,
    refetch,
  } = usePendingMaterialRequests()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const pendingMaterialRequests: ModelsMaterialRequest[] = Array.isArray(
    pendingMaterialRequestsData?.data
  )
    ? (pendingMaterialRequestsData.data as ModelsMaterialRequest[])
    : []

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading pending material requests...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={
              error?.message || 'Failed to load pending material requests'
            }
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Pending Material Requests
                </h2>
                <p className='text-muted-foreground'>
                  Pending material requests awaiting approval.
                </p>
              </div>
            </div>
            <PendingMaterialRequestTable
              data={pendingMaterialRequests}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
