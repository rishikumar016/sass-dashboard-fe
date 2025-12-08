import { z } from 'zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { zPostProcurementRfqsData } from 'client/zod.gen'
import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { RfqTable } from './rfq-table'

const route = getRouteApi('/_authenticated/procurement/rfqs/')

export function PendingRfq() {
  const { useGetAllRfqs } = useApi()
  const { data: rfqsData, isLoading, isError, error, refetch } = useGetAllRfqs()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  // create the type from the zod schema
  type Rfq = z.infer<typeof zPostProcurementRfqsData>['body']

  const rfqs: Rfq[] = Array.isArray(rfqsData?.data)
    ? (rfqsData.data as Rfq[])
    : []

  console.log(rfqs)

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen message='Loading RFQs...' className='min-h-[60vh]' />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load RFQs'}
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
            <RfqTable
              data={rfqs}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
