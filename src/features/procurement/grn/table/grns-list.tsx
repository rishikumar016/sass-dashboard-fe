import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsGoodsReceiptNote } from 'client'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { GrnsTable } from './grns-table'

const route = getRouteApi('/_authenticated/procurement/grns/')

export function GrnsList() {
  const { useGetAllGrns } = useApi()
  const { data: grnsData, isLoading, isError, error, refetch } = useGetAllGrns()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const grns: ModelsGoodsReceiptNote[] = Array.isArray(grnsData?.data)
    ? (grnsData.data as ModelsGoodsReceiptNote[])
    : []

  console.log(grns)

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen message='Loading GRNs...' className='min-h-[60vh]' />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load GRNs'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>GRNs List</h2>
                <p className='text-muted-foreground'>
                  List of all GRNs to be approved.
                </p>
              </div>
            </div>
            <GrnsTable data={grns} search={search} navigate={navigate} />
          </>
        )}
      </Main>
    </>
  )
}
