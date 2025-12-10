import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteInventoryItemsByIdMutation,
  getInventoryItemsQueryKey,
  getInventoryReorderAlertsPendingOptions,
  getInventoryReorderAlertsPendingQueryKey,
  getInventoryReorderCheckOptions,
  getInventoryReorderCheckQueryKey,
  getInventoryReportsLowStockOptions,
  getInventoryReportsLowStockQueryKey,
  getInventoryReportsReorderOptions,
  getInventoryReportsReorderQueryKey,
  postInventoryItemsMutation,
  postInventoryReorderAlertsByIdResolveMutation,
  postInventoryReorderAlertsGenerateMutation,
} from 'client/@tanstack/react-query.gen'

export function createReorderHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET COMPREHENSIVE REORDER REPORT
    useComprehensiveReorderReport: () => {
      return useQuery({
        ...getInventoryReportsReorderOptions(),
        queryKey: getInventoryReportsReorderQueryKey(),
      })
    },

    // GET BELOW REORDER CHECK
    useReorderCheck: () => {
      return useQuery({
        ...getInventoryReorderCheckOptions(),
        queryKey: getInventoryReorderCheckQueryKey(),
      })
    },

    // GET PENDING REORDER ALERTS
    usePendingReorderAlerts: (priority?: string) => {
      return useQuery({
        ...getInventoryReorderAlertsPendingOptions(
          priority
            ? {
                query: {
                  priority: priority,
                },
              }
            : undefined
        ),
        queryKey: getInventoryReorderAlertsPendingQueryKey(),
      })
    },

    // GENERATE REORDER ALERTS
    useGenerateReorderAlerts: () => {
      return useMutation({
        ...postInventoryReorderAlertsGenerateMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: [
              getInventoryReorderAlertsPendingQueryKey(),
              getInventoryReportsReorderQueryKey(),
              getInventoryReorderCheckQueryKey(),
              getInventoryReportsLowStockQueryKey(),
            ],
          })
        },
      })
    },

    // RESOLVE REORDER ALERT BY ID
    useResolveReorderAlert: () => {
      return useMutation({
        ...postInventoryReorderAlertsByIdResolveMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getInventoryReorderAlertsPendingQueryKey(),
          })
        },
      })
    },

    // GET LOW STOCK REPORT
    useLowStockReport: () => {
      return useQuery({
        ...getInventoryReportsLowStockOptions(),
        queryKey: getInventoryReportsLowStockQueryKey(),
      })
    },

    // CREATE NEW ITEM
    useCreateItem: () => {
      return useMutation({
        ...postInventoryItemsMutation(),
        // onMutate: async (newCategory, context) => {
        //   await context.client.cancelQueries({
        //     queryKey: getInventoryCategoriesQueryKey(),
        //   })

        //   const previousCategories = context.client.getQueryData(
        //     getInventoryCategoriesQueryKey()
        //   )

        //   // Optimistically update with proper structure
        //   context.client.setQueryData(
        //     getInventoryCategoriesQueryKey(),
        //     (old: GetInventoryCategoriesResponse) => {
        //       if (!old?.data || !Array.isArray(old.data)) return old

        //       // Create optimistic category with temporary ID
        //       const optimisticCategory = {
        //         ...newCategory.body,
        //         id: `temp-${Date.now()}`, // Temporary ID
        //         created_at: new Date().toISOString(),
        //         updated_at: new Date().toISOString(),
        //       }

        //       return {
        //         ...old,
        //         data: [...old.data, optimisticCategory],
        //       }
        //     }
        //   )

        //   return { previousCategories }
        // },
        // onError: (_, __, onMutateResult, context) => {
        //   // Restore the full structure, not just the array
        //   if (onMutateResult?.previousCategories) {
        //     context.client.setQueryData(
        //       getInventoryCategoriesQueryKey(),
        //       onMutateResult.previousCategories
        //     )
        //   }
        // },
        // onSettled: (_, __, ___, ____, context) =>
        //   context.client.invalidateQueries({
        //     queryKey: getInventoryCategoriesQueryKey(),
        //   }),
      })
    },

    // DELETE ITEM BY ID
    useDeleteItem: () => {
      return useMutation({
        ...deleteInventoryItemsByIdMutation(),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getInventoryItemsQueryKey(),
          })
        },
      })
    },
  }
}
