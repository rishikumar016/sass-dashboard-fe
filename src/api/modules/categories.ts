import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import {
  GetInventoryCategoriesResponse,
  ModelsCategory,
} from '@varaha-erp/typescript-sdk'
import {
  deleteInventoryCategoriesByIdMutation,
  getInventoryCategoriesOptions,
  getInventoryCategoriesQueryKey,
  postInventoryCategoriesMutation,
  putInventoryCategoriesByIdMutation,
} from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
import { AuthenticatedClient } from '@/lib/api-client'

export function createCategoriesHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET ALL CATEGORIES
    useCategories: () => {
      return useQuery({
        ...getInventoryCategoriesOptions({
          client: AuthenticatedClient(),
        }),
        queryKey: getInventoryCategoriesQueryKey(),
      })
    },

    // UPDATE CATEGORY BY ID
    useUpdateCategory: () => {
      return useMutation({
        ...putInventoryCategoriesByIdMutation({
          client: AuthenticatedClient(),
        }),
        // When mutate is called:
        onMutate: async (variables, context) => {
          // Cancel any outgoing refetches
          // (so they don't overwrite our optimistic update)
          await context.client.cancelQueries({
            queryKey: getInventoryCategoriesQueryKey(),
          })

          //   // Snapshot the previous value
          const previousCategories = context.client.getQueryData(
            getInventoryCategoriesQueryKey()
          )

          //   // Optimistically update to the new value
          context.client.setQueryData(
            getInventoryCategoriesQueryKey(),
            (old: GetInventoryCategoriesResponse) => {
              // Check if the data is an array and not empty
              if (!old?.data || !Array.isArray(old.data)) return old

              return {
                ...old,
                data: old.data.map((category: ModelsCategory) => {
                  if (category.id === variables.path.id) {
                    const updatedCategory = {
                      ...category,
                      ...variables.body,
                    }

                    return updatedCategory
                  }
                  return category
                }),
              }
            }
          )

          //   // Return a result with the snapshotted value
          return { previousCategories }
        },
        // If the mutation fails,
        // use the result returned from onMutate to roll back
        onError: (_, __, onMutateResult, context) => {
          context.client.setQueryData(
            getInventoryCategoriesQueryKey(),
            onMutateResult?.previousCategories as ModelsCategory[]
          )
        },
        // Always refetch after error or success:
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({
            queryKey: getInventoryCategoriesQueryKey(),
          }),

        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getInventoryCategoriesQueryKey(),
          })
        },
      })
    },

    // CREATE NEW CATEGORY
    useCreateCategory: () => {
      return useMutation({
        ...postInventoryCategoriesMutation({
          client: AuthenticatedClient(),
        }),
        onMutate: async (newCategory, context) => {
          await context.client.cancelQueries({
            queryKey: getInventoryCategoriesQueryKey(),
          })

          const previousCategories = context.client.getQueryData(
            getInventoryCategoriesQueryKey()
          )

          // Optimistically update with proper structure
          context.client.setQueryData(
            getInventoryCategoriesQueryKey(),
            (old: GetInventoryCategoriesResponse) => {
              if (!old?.data || !Array.isArray(old.data)) return old

              // Create optimistic category with temporary ID
              const optimisticCategory = {
                ...newCategory.body,
                id: `temp-${Date.now()}`, // Temporary ID
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }

              return {
                ...old,
                data: [...old.data, optimisticCategory],
              }
            }
          )

          return { previousCategories }
        },
        onError: (_, __, onMutateResult, context) => {
          // Restore the full structure, not just the array
          if (onMutateResult?.previousCategories) {
            context.client.setQueryData(
              getInventoryCategoriesQueryKey(),
              onMutateResult.previousCategories
            )
          }
        },
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({
            queryKey: getInventoryCategoriesQueryKey(),
          }),
      })
    },

    // DELETE CATEGORY BY ID
    useDeleteCategory: () => {
      return useMutation({
        ...deleteInventoryCategoriesByIdMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getInventoryCategoriesQueryKey(),
          })
        },
      })
    },
  }
}
