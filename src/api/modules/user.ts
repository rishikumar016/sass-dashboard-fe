import { useMutation, useQuery } from '@tanstack/react-query'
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
import { ModelsUser } from '@varaha-erp/typescript-sdk/types.gen'
import {
  GetAuthMeResponse,
  GetUsersResponse,
} from '@varaha-erp/typescript-sdk/types.gen'
import { AuthenticatedClient } from '@/lib/api-client'

export function createUserHooks() {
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

        // When mutate is called:
        onMutate: async (variables, context) => {
          // Cancel any outgoing refetches
          // (so they don't overwrite our optimistic update)
          await context.client.cancelQueries({ queryKey: getUsersQueryKey() })

          // Snapshot the previous value
          const previousUsers = context.client.getQueryData(getUsersQueryKey())

          // Get roles data for optimistic role updates
          const rolesData = context.client.getQueryData(['roles']) as any

          // Optimistically update to the new value
          context.client.setQueryData(
            getUsersQueryKey(),
            (old: GetUsersResponse) => {
              if (!old?.data || !Array.isArray(old.data)) return old

              return {
                ...old,
                data: old.data.map((user: ModelsUser) => {
                  if (user.id === variables.path.id) {
                    const updatedUser = { ...user, ...variables.body }

                    // If updating role_id, also update the role object for UI consistency
                    if (variables.body.role_id && rolesData?.data) {
                      const newRole = rolesData.data.find(
                        (r: any) => r.id === variables.body.role_id
                      )
                      if (newRole) {
                        updatedUser.role = newRole
                      }
                    }

                    return updatedUser
                  }
                  return user
                }),
              }
            }
          )

          // Return a result with the snapshotted value
          return { previousUsers }
        },
        // If the mutation fails,
        // use the result returned from onMutate to roll back
        onError: (_, __, onMutateResult, context) => {
          context.client.setQueryData(
            getUsersQueryKey(),
            onMutateResult?.previousUsers as ModelsUser[]
          )
        },
        // Always refetch after error or success:
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({ queryKey: getUsersQueryKey() }),
      })
    },

    // UPDATE CURRENT USER
    useUpdateCurrentUser: () => {
      return useMutation({
        ...putUsersByIdMutation({
          client: AuthenticatedClient(),
        }),
        // When mutate is called:
        onMutate: async (newUser, context) => {
          // Cancel any outgoing refetches
          // (so they don't overwrite our optimistic update)
          await context.client.cancelQueries({ queryKey: getAuthMeQueryKey() })

          // Snapshot the previous value
          const previousAuthMe =
            context.client.getQueryData(getAuthMeQueryKey())

          // Optimistically update with proper structure
          context.client.setQueryData(
            getAuthMeQueryKey(),
            (old: GetAuthMeResponse) => {
              if (!old?.data || !Array.isArray(old.data)) return old

              return {
                ...old,
                data: { ...old.data, ...newUser.body },
              }
            }
          )
          // Return a result with the snapshotted value
          return { previousAuthMe }
        },
        // If the mutation fails,
        // use the result returned from onMutate to roll back
        onError: (_, __, onMutateResult, context) => {
          context.client.setQueryData(
            getAuthMeQueryKey(),
            onMutateResult?.previousAuthMe as GetAuthMeResponse
          )
        },
        // Always refetch after error or success:
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({ queryKey: getAuthMeQueryKey() }),
      })
    },

    // CREATE NEW USER
    useCreateUser: () => {
      return useMutation({
        ...postUsersMutation({
          client: AuthenticatedClient(),
        }),
        onMutate: async (newUser, context) => {
          await context.client.cancelQueries({ queryKey: getUsersQueryKey() })

          const previousUsers = context.client.getQueryData(getUsersQueryKey())

          // Optimistically update with proper structure
          context.client.setQueryData(
            getUsersQueryKey(),
            (old: GetUsersResponse) => {
              if (!old?.data || !Array.isArray(old.data)) return old

              // Create optimistic user with temporary ID
              const optimisticUser = {
                ...newUser.body,
                id: `temp-${Date.now()}`, // Temporary ID
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }

              return {
                ...old,
                data: [...old.data, optimisticUser],
              }
            }
          )

          return { previousUsers }
        },
        onError: (_, __, onMutateResult, context) => {
          // Restore the full structure, not just the array
          if (onMutateResult?.previousUsers) {
            context.client.setQueryData(
              getUsersQueryKey(),
              onMutateResult.previousUsers
            )
          }
        },
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({ queryKey: getUsersQueryKey() }),
      })
    },

    // DELETE USER BY ID (Actually sets status to inactive)
    useDeleteUser: () => {
      return useMutation({
        ...deleteUsersByIdMutation({
          client: AuthenticatedClient(),
        }),
        onMutate: async (variables, context) => {
          // Cancel any outgoing refetches
          await context.client.cancelQueries({ queryKey: getUsersQueryKey() })

          // Snapshot the previous value
          const previousUsers = context.client.getQueryData(getUsersQueryKey())

          // Optimistically update user status to inactive
          context.client.setQueryData(
            getUsersQueryKey(),
            (old: GetUsersResponse) => {
              if (!old?.data || !Array.isArray(old.data)) return old

              return {
                ...old,
                data: old.data.map((user: ModelsUser) => {
                  if (user.id === variables.path.id) {
                    return {
                      ...user,
                      status: 'inactive', // or whatever your inactive status value is
                      updated_at: new Date().toISOString(),
                    }
                  }
                  return user
                }),
              }
            }
          )

          return { previousUsers }
        },
        onError: (_, __, onMutateResult, context) => {
          // Restore the previous state on error
          if (onMutateResult?.previousUsers) {
            context.client.setQueryData(
              getUsersQueryKey(),
              onMutateResult.previousUsers
            )
          }
        },
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({ queryKey: getUsersQueryKey() }),
      })
    },

    // REACTIVATE USER BY ID
    useReactivateUser: () => {
      return useMutation({
        ...postUsersByIdReactivateMutation({
          client: AuthenticatedClient(),
        }),
        onMutate: async (variables, context) => {
          // Cancel any outgoing refetches
          await context.client.cancelQueries({ queryKey: getUsersQueryKey() })

          // Snapshot the previous value
          const previousUsers = context.client.getQueryData(getUsersQueryKey())

          // Optimistically update user status to inactive
          context.client.setQueryData(
            getUsersQueryKey(),
            (old: GetUsersResponse) => {
              if (!old?.data || !Array.isArray(old.data)) return old

              return {
                ...old,
                data: old.data.map((user: ModelsUser) => {
                  if (user.id === variables.path.id) {
                    return {
                      ...user,
                      status: 'Active',
                      updated_at: new Date().toISOString(),
                    }
                  }
                  return user
                }),
              }
            }
          )

          return { previousUsers }
        },
        onError: (_, __, onMutateResult, context) => {
          // Restore the previous state on error
          if (onMutateResult?.previousUsers) {
            context.client.setQueryData(
              getUsersQueryKey(),
              onMutateResult.previousUsers
            )
          }
        },
        onSettled: (_, __, ___, ____, context) =>
          context.client.invalidateQueries({ queryKey: getUsersQueryKey() }),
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
