import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import {
  deleteInventoryItemsByIdMutation,
  getInventoryItemsQueryKey,
  getInventoryReorderAlertsPendingQueryKey,
  getInventoryReportsLowStockOptions,
  getInventoryReportsLowStockQueryKey,
  getProcurementMaterialRequestsOptions,
  getProcurementMaterialRequestsPendingOptions,
  getProcurementMaterialRequestsPendingQueryKey,
  getProcurementMaterialRequestsQueryKey,
  getProcurementMaterialRequestsDashboardOptions,
  getProcurementMaterialRequestsDashboardQueryKey,
  postInventoryItemsMutation,
  postInventoryReorderAlertsByIdResolveMutation,
  getProcurementMaterialRequestsOverdueOptions,
  getProcurementMaterialRequestsOverdueQueryKey,
  getProcurementMaterialRequestsMyRequestsOptions,
  getProcurementMaterialRequestsMyRequestsQueryKey,
  getProcurementMaterialRequestsUrgentOptions,
  getProcurementMaterialRequestsUrgentQueryKey,
} from 'client/@tanstack/react-query.gen'
import { useAuthStore } from '@/stores/auth-store'

export function createProcurementHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET MATERIAL REQUESTS
    useMaterialRequests: () => {
      return useQuery({
        ...getProcurementMaterialRequestsOptions(),
        queryKey: getProcurementMaterialRequestsQueryKey(),
      })
    },

    // GET MY MATERIAL REQUESTS
    useMyMaterialRequests: () => {
      const user = useAuthStore((state) => state.auth.user)
      if (!user) {
        throw new Error('User not found')
      }
      return useQuery({
        ...getProcurementMaterialRequestsMyRequestsOptions({
          query: {
            user_id: user.id ?? '',
          },
        }),
        queryKey: getProcurementMaterialRequestsMyRequestsQueryKey({
          query: {
            user_id: user.id ?? '',
          },
        }),
      })
    },

    // GET PENDING MATERIAL REQUESTS
    usePendingMaterialRequests: () => {
      return useQuery({
        ...getProcurementMaterialRequestsPendingOptions(),
        queryKey: getProcurementMaterialRequestsPendingQueryKey(),
      })
    },

    // GET URGENT MATERIAL REQUESTS
    useUrgentMaterialRequests: () => {
      return useQuery({
        ...getProcurementMaterialRequestsUrgentOptions(),
        queryKey: getProcurementMaterialRequestsUrgentQueryKey(),
      })
    },

    // GET OVERDUE MATERIAL REQUESTS
    useOverdueMaterialRequests: () => {
      return useQuery({
        ...getProcurementMaterialRequestsOverdueOptions(),
        queryKey: getProcurementMaterialRequestsOverdueQueryKey(),
      })
    },

    // GET MATERIAL REQUEST STATISTICS DASHBOARD
    useMaterialRequestStatistics: () => {
      return useQuery({
        ...getProcurementMaterialRequestsDashboardOptions(),
        queryKey: getProcurementMaterialRequestsDashboardQueryKey(),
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
