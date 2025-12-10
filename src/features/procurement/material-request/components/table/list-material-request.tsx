import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsMaterialRequest } from 'client'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { MaterialRequestTable } from './list-material-request-table'

const route = getRouteApi('/_authenticated/procurement/material-request/')

export function ListMaterialRequest() {
  const { useMaterialRequests } = useApi()
  const {
    data: materialRequestsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useMaterialRequests()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const materialRequests: ModelsMaterialRequest[] = Array.isArray(
    materialRequestsData?.data
  )
    ? (materialRequestsData.data as ModelsMaterialRequest[])
    : []

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading material requests...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load material requests'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Material Requests
                </h2>
                <p className='text-muted-foreground'>
                  List of all material requests to be approved.
                </p>
              </div>
            </div>
            <MaterialRequestTable
              data={materialRequests}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
