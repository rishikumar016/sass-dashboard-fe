import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import {
  GetInventoryLocationsResponse,
  ModelsLocation,
} from '@varaha-erp/typescript-sdk'
import {
  deleteInventoryLocationsByIdMutation,
  getInventoryLocationsOptions,
  getInventoryLocationsQueryKey,
  postInventoryLocationsMutation,
  putInventoryLocationsByIdMutation,
} from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
import { AuthenticatedClient } from '@/lib/api-client'

export function createLocationsHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET ALL LOCATIONS
    useLocations: () => {
      return useQuery({
        ...getInventoryLocationsOptions({
          client: AuthenticatedClient(),
        }),
        queryKey: getInventoryLocationsQueryKey(),
      })
    },

    // UPDATE LOCATION BY ID
    useUpdateLocation: () => {
      return useMutation({
        ...putInventoryLocationsByIdMutation({
          client: AuthenticatedClient(),
        }),
        // When mutate is called:
        onMutate: async (variables, context) => {
          // Cancel any outgoing refetches
          // (so they don't overwrite our optimistic update)
          await context.client.cancelQueries({
            queryKey: getInventoryLocationsQueryKey(),
          })

          //   // Snapshot the previous value
          const previousLocations = context.client.getQueryData(
            getInventoryLocationsQueryKey()
          )

          //   // Optimistically update to the new value
          context.client.setQueryData(
            getInventoryLocationsQueryKey(),
            (old: GetInventoryLocationsResponse) => {
              // Check if the data is an array and not empty
              if (!old?.data || !Array.isArray(old.data)) return old

              return {
                ...old,
                data: old.data.map((location: ModelsLocation) => {
                  if (location.id === variables.path.id) {
                    const updatedLocation = {
                      ...location,
                      ...variables.body,
                    }

                    return updatedLocation
                  }
                  return location
                }),
              }
            }
          )

          //   // Return a result with the snapshotted value
          return { previousLocations }
        },
        // If the mutation fails,
        // use the result returned from onMutate to roll back
        onError: (_, __, onMutateResult, context) => {
          context.client.setQueryData(
            getInventoryLocationsQueryKey(),
            onMutateResult?.previousLocations as ModelsLocation[]
          )
        },
        // Always refetch after error or success:
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({
            queryKey: getInventoryLocationsQueryKey(),
          }),
      })
    },

    // CREATE NEW LOCATION
    useCreateLocation: () => {
      return useMutation({
        ...postInventoryLocationsMutation({
          client: AuthenticatedClient(),
        }),
        onMutate: async (newLocation, context) => {
          await context.client.cancelQueries({
            queryKey: getInventoryLocationsQueryKey(),
          })

          const previousLocations = context.client.getQueryData(
            getInventoryLocationsQueryKey()
          )

          // Optimistically update with proper structure
          context.client.setQueryData(
            getInventoryLocationsQueryKey(),
            (old: GetInventoryLocationsResponse) => {
              if (!old?.data || !Array.isArray(old.data)) return old

              // Create optimistic location with temporary ID
              const optimisticLocation = {
                ...newLocation.body,
                id: `temp-${Date.now()}`, // Temporary ID
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }

              return {
                ...old,
                data: [...old.data, optimisticLocation],
              }
            }
          )

          return { previousLocations }
        },
        onError: (_, __, onMutateResult, context) => {
          // Restore the full structure, not just the array
          if (onMutateResult?.previousLocations) {
            context.client.setQueryData(
              getInventoryLocationsQueryKey(),
              onMutateResult.previousLocations
            )
          }
        },
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({
            queryKey: getInventoryLocationsQueryKey(),
          }),
      })
    },

    // DELETE LOCATION BY ID
    useDeleteLocation: () => {
      return useMutation({
        ...deleteInventoryLocationsByIdMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getInventoryLocationsQueryKey(),
          })
        },
      })
    },
  }
}
