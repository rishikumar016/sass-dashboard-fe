import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteInventoryItemsByIdMutation,
  getInventoryItemsByIdOptions,
  getInventoryItemsByIdQueryKey,
  getInventoryItemsOptions,
  getInventoryItemsQueryKey,
  postInventoryItemsMutation,
  putInventoryItemsByIdMutation,
} from 'client/@tanstack/react-query.gen'

export function createItemsHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET ALL ITEMS
    useItems: () => {
      return useQuery({
        ...getInventoryItemsOptions(),
        queryKey: getInventoryItemsQueryKey(),
      })
    },

    // GET ITEM BY ID
    useItem: (id: string) => {
      return useQuery({
        ...getInventoryItemsByIdOptions({
          path: {
            id,
          },
        }),
        queryKey: getInventoryItemsByIdQueryKey({
          path: {
            id,
          },
        }),
      })
    },

    // UPDATE ITEM BY ID
    useUpdateItem: () => {
      return useMutation({
        ...putInventoryItemsByIdMutation(),
        // When mutate is called:
        // onMutate: async (variables, context) => {
        //   // Cancel any outgoing refetches
        //   // (so they don't overwrite our optimistic update)
        //   await context.client.cancelQueries({
        //     queryKey: getInventoryCategoriesQueryKey(),
        //   })

        //   //   // Snapshot the previous value
        //   const previousCategories = context.client.getQueryData(
        //     getInventoryCategoriesQueryKey()
        //   )

        //   //   // Optimistically update to the new value
        //   context.client.setQueryData(
        //     getInventoryCategoriesQueryKey(),
        //     (old: GetInventoryCategoriesResponse) => {
        //       // Check if the data is an array and not empty
        //       if (!old?.data || !Array.isArray(old.data)) return old

        //       return {
        //         ...old,
        //         data: old.data.map((category: ModelsCategory) => {
        //           if (category.id === variables.path.id) {
        //             const updatedCategory = {
        //               ...category,
        //               ...variables.body,
        //             }

        //             return updatedCategory
        //           }
        //           return category
        //         }),
        //       }
        //     }
        //   )

        //   //   // Return a result with the snapshotted value
        //   return { previousCategories }
        // },
        // // If the mutation fails,
        // // use the result returned from onMutate to roll back
        // onError: (_, __, onMutateResult, context) => {
        //   context.client.setQueryData(
        //     getInventoryCategoriesQueryKey(),
        //     onMutateResult?.previousCategories as ModelsCategory[]
        //   )
        // },
        // // Always refetch after error or success:
        // onSettled: (_, __, ___, ____, context) =>
        //   context.client.invalidateQueries({
        //     queryKey: getInventoryCategoriesQueryKey(),
        //   }),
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
