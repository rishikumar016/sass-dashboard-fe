import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getAuthMeOptions,
  getAuthMeQueryKey,
  getUsersOptions,
  getUsersQueryKey,
  postUsersMutation,
  putUsersByIdMutation,
  deleteUsersByIdMutation,
  postUsersByIdReactivateMutation,
  postUsersByIdResetPasswordMutation,
} from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
import { AuthenticatedClient } from '@/lib/api-client'

export function createUserHooks(
  queryClient: ReturnType<typeof useQueryClient>
) {
  return {
    // GET CURRENT USER
    useUser: () => {
      return useQuery({
        ...getAuthMeOptions({
          client: AuthenticatedClient(),
        }),
        queryKey: getAuthMeQueryKey(),
      })
    },

    // GET ALL USERS
    useUsers: () => {
      return useQuery({
        ...getUsersOptions({
          client: AuthenticatedClient(),
        }),
        queryKey: getUsersQueryKey(),
      })
    },

    // UPDATE USER BY ID
    useUpdateUser: () => {
      return useMutation({
        ...putUsersByIdMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          // Invalidate both the users list and the current user query
          queryClient.invalidateQueries({
            queryKey: getUsersQueryKey(),
          })
          queryClient.invalidateQueries({
            queryKey: getAuthMeQueryKey(),
          })
        },
      })
    },

    // UPDATE CURRENT USER
    useUpdateCurrentUser: () => {
      return useMutation({
        ...putUsersByIdMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getAuthMeQueryKey(),
          })
        },
      })
    },

    // CREATE NEW USER
    useCreateUser: () => {
      return useMutation({
        ...postUsersMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getUsersQueryKey(),
          })
        },
      })
    },

    // DELETE USER BY ID
    useDeleteUser: () => {
      return useMutation({
        ...deleteUsersByIdMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getUsersQueryKey(),
          })
        },
      })
    },

    // REACTIVATE USER BY ID
    useReactivateUser: () => {
      return useMutation({
        ...postUsersByIdReactivateMutation({
          client: AuthenticatedClient(),
        }),
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getUsersQueryKey(),
          })
        },
      })
    },

    // RESET PASSWORD BY ID
    useResetPassword: () => {
      return useMutation({
        ...postUsersByIdResetPasswordMutation({
          client: AuthenticatedClient(),
        }),
      })
    },
  }
}
