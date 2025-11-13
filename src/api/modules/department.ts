import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import {
  deleteDepartmentsByIdMutation,
  getDepartmentsOptions,
  getDepartmentsQueryKey,
  postDepartmentsMutation,
  putDepartmentsByIdMutation,
} from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
import {
  GetDepartmentsResponse,
  ModelsDepartment,
} from '@varaha-erp/typescript-sdk/types.gen'
import { AuthenticatedClient } from '@/lib/api-client'

export function createDepartmentHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET ALL DEPARTMENTS
    useDepartments: () => {
      return useQuery({
        ...getDepartmentsOptions({
          client: AuthenticatedClient(),
        }),
        queryKey: getDepartmentsQueryKey(),
      })
    },

    // UPDATE DEPARTMENT BY ID
    useUpdateDepartment: () => {
      return useMutation({
        ...putDepartmentsByIdMutation({
          client: AuthenticatedClient(),
        }),
        // When mutate is called:
        onMutate: async (variables, context) => {
          // Cancel any outgoing refetches
          // (so they don't overwrite our optimistic update)
          await context.client.cancelQueries({
            queryKey: getDepartmentsQueryKey(),
          })

          // Snapshot the previous value
          const previousDepartments = context.client.getQueryData(
            getDepartmentsQueryKey()
          )

          // Optimistically update to the new value
          context.client.setQueryData(
            getDepartmentsQueryKey(),
            (old: GetDepartmentsResponse) => {
              // Check if the data is an array and not empty
              if (!old?.data || !Array.isArray(old.data)) return old

              return {
                ...old,
                data: old.data.map((department: ModelsDepartment) => {
                  if (department.id === variables.path.id) {
                    const updatedDepartment = {
                      ...department,
                      ...variables.body,
                    }

                    return updatedDepartment
                  }
                  return department
                }),
              }
            }
          )

          // Return a result with the snapshotted value
          return { previousDepartments }
        },
        // If the mutation fails,
        // use the result returned from onMutate to roll back
        onError: (_, __, onMutateResult, context) => {
          context.client.setQueryData(
            getDepartmentsQueryKey(),
            onMutateResult?.previousDepartments as ModelsDepartment[]
          )
        },
        // Always refetch after error or success:
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({
            queryKey: getDepartmentsQueryKey(),
          }),
      })
    },

    // CREATE NEW DEPARTMENT
    useCreateDepartment: () => {
      return useMutation({
        ...postDepartmentsMutation({
          client: AuthenticatedClient(),
        }),
        onMutate: async (newDepartment, context) => {
          await context.client.cancelQueries({
            queryKey: getDepartmentsQueryKey(),
          })

          const previousDepartments = context.client.getQueryData(
            getDepartmentsQueryKey()
          )

          // Optimistically update with proper structure
          context.client.setQueryData(
            getDepartmentsQueryKey(),
            (old: GetDepartmentsResponse) => {
              if (!old?.data || !Array.isArray(old.data)) return old

              // Create optimistic department with temporary ID
              const optimisticDepartment = {
                ...newDepartment.body,
                id: `temp-${Date.now()}`, // Temporary ID
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }

              return {
                ...old,
                data: [...old.data, optimisticDepartment],
              }
            }
          )

          return { previousDepartments }
        },
        onError: (_, __, onMutateResult, context) => {
          // Restore the full structure, not just the array
          if (onMutateResult?.previousDepartments) {
            context.client.setQueryData(
              getDepartmentsQueryKey(),
              onMutateResult.previousDepartments
            )
          }
        },
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({
            queryKey: getDepartmentsQueryKey(),
          }),
      })
    },

    // DELETE DEPARTMENT BY ID
    useDeleteDepartment: () => {
      return useMutation({
        ...deleteDepartmentsByIdMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getDepartmentsQueryKey(),
          })
        },
      })
    },
  }
}
