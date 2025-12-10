import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsMaterialRequest } from 'client'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { UrgentMaterialRequestTable } from './urgent-material-request-table'

const route = getRouteApi('/_authenticated/procurement/material-request/')

export function UrgentMaterialRequest() {
  const { useUrgentMaterialRequests } = useApi()
  const {
    data: urgentMaterialRequestsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useUrgentMaterialRequests()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const urgentMaterialRequests: ModelsMaterialRequest[] = Array.isArray(
    urgentMaterialRequestsData?.data
  )
    ? (urgentMaterialRequestsData.data as ModelsMaterialRequest[])
    : []

  console.log(urgentMaterialRequests)

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading urgent material requests...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={
              error?.message || 'Failed to load urgent material requests'
            }
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Urgent Material Requests
                </h2>
                <p className='text-muted-foreground'>
                  Urgent material requests.
                </p>
              </div>
            </div>
            <UrgentMaterialRequestTable
              data={urgentMaterialRequests}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
