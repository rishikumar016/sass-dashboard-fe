import { z } from 'zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { zPostProcurementQuotationsData } from 'client/zod.gen'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { QuotationsTable } from './quotations-table'

const route = getRouteApi('/_authenticated/procurement/quotations/')

export function QuotationsList() {
  const { useGetAllQuotations } = useApi()
  const {
    data: quotationsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetAllQuotations()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  // create the type from the zod schema
  type Quotation = z.infer<typeof zPostProcurementQuotationsData>['body'] & {
    id: string
  }

  const quotations: Quotation[] = Array.isArray(quotationsData?.data)
    ? (quotationsData.data as Quotation[])
    : []

  console.log(quotations)

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading Quotations...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load Quotations'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Quotations List
                </h2>
                <p className='text-muted-foreground'>
                  List of all quotations to be approved.
                </p>
              </div>
            </div>
            <QuotationsTable
              data={quotations}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
