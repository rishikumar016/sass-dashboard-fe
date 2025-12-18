import { z } from 'zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsPurchaseOrder } from 'client/types.gen'
import { zPostProcurementRfqsData } from 'client/zod.gen'

import { ErrorScreen } from '@/components/error-screen'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'

import { PurchaseOrderTable } from './po-table'

const route = getRouteApi('/_authenticated/procurement/purchase-orders/')

export function PurchaseOrderList() {
  const { useGetAllPurchaseOrders } = useApi()
  const {
    data: purchaseOrdersData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetAllPurchaseOrders()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const purchaseOrders: ModelsPurchaseOrder[] = Array.isArray(
    purchaseOrdersData?.data
  )
    ? (purchaseOrdersData.data as ModelsPurchaseOrder[])
    : []

  return (
    <>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading Purchase Orders...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load Purchase Orders'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>POs List</h2>
                <p className='text-muted-foreground'>
                  List of all purchase orders.
                </p>
              </div>
            </div>
            <PurchaseOrderTable
              data={purchaseOrders}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
