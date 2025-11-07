import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getAuthMeOptions,
  getAuthMeQueryKey,
  getUsersOptions,
  getUsersQueryKey,
  putUsersByIdMutation,
} from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
import { AuthenticatedClient } from '@/lib/api-client'

// GET CURRENT USER
export const useUser = () => {
  return useQuery({
    ...getAuthMeOptions({
      client: AuthenticatedClient(),
    }),
    queryKey: getAuthMeQueryKey(),
  })
}

// UPDATE CURRENT USER
export const updateCurrentUser = () => {
  const queryClient = useQueryClient()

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
}

// UPDATE USER
export const updateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    ...putUsersByIdMutation({
      client: AuthenticatedClient(),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getUsersQueryKey(),
      })
    },
  })
}

// GET ALL USERS
export const useUsers = () => {
  return useQuery({
    ...getUsersOptions({
      client: AuthenticatedClient(),
    }),
    queryKey: getUsersQueryKey(),
  })
}
