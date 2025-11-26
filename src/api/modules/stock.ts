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

    // GET STOCK HISTORY
    useStockHistory: (
      itemId: string,
      options?: {
        location_id?: string
        transaction_type?: string
        start_date?: string
        end_date?: string
      }
    ) => {
      return useQuery({
        ...getInventoryStockHistoryOptions({
          query: {
            item_id: itemId as unknown as number,
            location_id: options?.location_id as unknown as number,
            transaction_type: options?.transaction_type,
            start_date: options?.start_date,
            end_date: options?.end_date,
          },
        }),
        queryKey: getInventoryStockHistoryQueryKey({
          query: {
            item_id: itemId as unknown as number,
            location_id: options?.location_id as unknown as number,
            transaction_type: options?.transaction_type,
            start_date: options?.start_date,
            end_date: options?.end_date,
          },
        }),
        enabled: !!itemId,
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

    // UPDATE LOCATION BY ID
    // useUpdateLocation: () => {
    //   return useMutation({
    //     ...putInventoryLocationsByIdMutation({
    //     }),
    //     // When mutate is called:
    //     onMutate: async (variables, context) => {
    //       // Cancel any outgoing refetches
    //       // (so they don't overwrite our optimistic update)
    //       await context.client.cancelQueries({
    //         queryKey: getInventoryLocationsQueryKey(),
    //       })

    //       //   // Snapshot the previous value
    //       const previousLocations = context.client.getQueryData(
    //         getInventoryLocationsQueryKey()
    //       )

    //       //   // Optimistically update to the new value
    //       context.client.setQueryData(
    //         getInventoryLocationsQueryKey(),
    //         (old: GetInventoryLocationsResponse) => {
    //           // Check if the data is an array and not empty
    //           if (!old?.data || !Array.isArray(old.data)) return old

    //           return {
    //             ...old,
    //             data: old.data.map((location: ModelsLocation) => {
    //               if (location.id === variables.path.id) {
    //                 const updatedLocation = {
    //                   ...location,
    //                   ...variables.body,
    //                 }

    //                 return updatedLocation
    //               }
    //               return location
    //             }),
    //           }
    //         }
    //       )

    //       //   // Return a result with the snapshotted value
    //       return { previousLocations }
    //     },
    //     // If the mutation fails,
    //     // use the result returned from onMutate to roll back
    //     onError: (_, __, onMutateResult, context) => {
    //       context.client.setQueryData(
    //         getInventoryLocationsQueryKey(),
    //         onMutateResult?.previousLocations as ModelsLocation[]
    //       )
    //     },
    //     // Always refetch after error or success:
    //     onSettled: (_, __, ___, ____, context) =>
    //       context.client.invalidateQueries({
    //         queryKey: getInventoryLocationsQueryKey(),
    //       }),
    //   })
    // },

    // CREATE NEW LOCATION
    // useCreateLocation: () => {
    //   return useMutation({
    //     ...postInventoryLocationsMutation({
    //     }),
    //     onMutate: async (newLocation, context) => {
    //       await context.client.cancelQueries({
    //         queryKey: getInventoryLocationsQueryKey(),
    //       })

    //       const previousLocations = context.client.getQueryData(
    //         getInventoryLocationsQueryKey()
    //       )

    //       // Optimistically update with proper structure
    //       context.client.setQueryData(
    //         getInventoryLocationsQueryKey(),
    //         (old: GetInventoryLocationsResponse) => {
    //           if (!old?.data || !Array.isArray(old.data)) return old

    //           // Create optimistic location with temporary ID
    //           const optimisticLocation = {
    //             ...newLocation.body,
    //             id: `temp-${Date.now()}`, // Temporary ID
    //             created_at: new Date().toISOString(),
    //             updated_at: new Date().toISOString(),
    //           }

    //           return {
    //             ...old,
    //             data: [...old.data, optimisticLocation],
    //           }
    //         }
    //       )

    //       return { previousLocations }
    //     },
    //     onError: (_, __, onMutateResult, context) => {
    //       // Restore the full structure, not just the array
    //       if (onMutateResult?.previousLocations) {
    //         context.client.setQueryData(
    //           getInventoryLocationsQueryKey(),
    //           onMutateResult.previousLocations
    //         )
    //       }
    //     },
    //     onSettled: (_, __, ___, ____, context) =>
    //       context.client.invalidateQueries({
    //         queryKey: getInventoryLocationsQueryKey(),
    //       }),
    //   })
    // },

    // DELETE LOCATION BY ID
    // useDeleteLocation: () => {
    //   return useMutation({
    //     ...deleteInventoryLocationsByIdMutation({
    //       client: AuthenticatedClient(),
    //     }),
    //     onSuccess: () => {
    //       queryClient.invalidateQueries({
    //         queryKey: getInventoryLocationsQueryKey(),
    //       })
    //     },
    //   })
    // },
  }
}
