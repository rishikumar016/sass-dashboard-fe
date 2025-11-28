import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getInventoryStockCurrentOptions,
  getInventoryStockCurrentQueryKey,
  getInventoryStockHistoryOptions,
  getInventoryStockHistoryQueryKey,
  getInventoryStockTotalOptions,
  getInventoryStockTotalQueryKey,
  postInventoryStockAdjustmentMutation,
  postInventoryStockMovementMutation,
  postInventoryStockTransferMutation,
} from 'client/@tanstack/react-query.gen'

export function createStockHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET CURRENT STOCK
    useCurrentStock: (itemId?: string, locationId?: string) => {
      return useQuery({
        ...getInventoryStockCurrentOptions({
          query: {
            item_id: itemId as unknown as number,
            location_id: locationId as unknown as number,
          },
        }),
        queryKey: getInventoryStockCurrentQueryKey({
          query: {
            item_id: itemId as unknown as number,
            location_id: locationId as unknown as number,
          },
        }),
      })
    },

    // GET TOTAL STOCK
    useTotalStock: (itemId: number) => {
      return useQuery({
        ...getInventoryStockTotalOptions({
          query: {
            item_id: itemId,
          },
        }),
        queryKey: getInventoryStockTotalQueryKey({
          query: {
            item_id: itemId,
          },
        }),
      })
    },

    useStockHistory: (
      itemId: string,
      options?: {
        location_id?: string
        transaction_type?: string
        start_date?: string
        end_date?: string
      }
    ) => {
      const queryParams = {
        item_id: itemId as unknown as number,
        location_id: options?.location_id as unknown as number,
        transaction_type: options?.transaction_type,
        start_date: options?.start_date,
        end_date: options?.end_date,
      }

      const queryKey = getInventoryStockHistoryQueryKey({
        query: queryParams,
      })
      return useQuery({
        ...getInventoryStockHistoryOptions({
          query: queryParams,
        }),
        queryKey,
        enabled: !!itemId,
        staleTime: 0, // Always refetch when queryKey changes
      })
    },

    // STOCK TRANSFER
    useStockTransfer: () => {
      return useMutation({
        ...postInventoryStockTransferMutation(),
        onSuccess: () => {
          // Invalidate all stock-related queries
          queryClient.invalidateQueries({
            predicate: (query) =>
              query.queryKey[0] === 'getInventoryStockCurrent' ||
              query.queryKey[0] === 'getInventoryStockTotal' ||
              query.queryKey[0] === 'getInventoryStockHistory',
          })
        },
      })
    },

    // STOCK ADJUSTMENT
    useStockAdjustment: () => {
      return useMutation({
        ...postInventoryStockAdjustmentMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            predicate: (query) =>
              query.queryKey[0] === 'getInventoryStockCurrent' ||
              query.queryKey[0] === 'getInventoryStockTotal' ||
              query.queryKey[0] === 'getInventoryStockHistory',
          })
        },
      })
    },

    // STOCK MOVEMENT (Generic - Receipt/Issue)
    useStockMovement: () => {
      return useMutation({
        ...postInventoryStockMovementMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            predicate: (query) =>
              query.queryKey[0] === 'getInventoryStockCurrent' ||
              query.queryKey[0] === 'getInventoryStockTotal' ||
              query.queryKey[0] === 'getInventoryStockHistory',
          })
        },
      })
    },
  }
}
