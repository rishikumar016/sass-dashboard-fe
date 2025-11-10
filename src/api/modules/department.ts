import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import {
  deleteDepartmentsByIdMutation,
  getDepartmentsOptions,
  getDepartmentsQueryKey,
  postDepartmentsMutation,
  putDepartmentsByIdMutation,
} from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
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
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getDepartmentsQueryKey(),
          })
        },
      })
    },

    // CREATE NEW DEPARTMENT
    useCreateDepartment: () => {
      return useMutation({
        ...postDepartmentsMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getDepartmentsQueryKey(),
          })
        },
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
