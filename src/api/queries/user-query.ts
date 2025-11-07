import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import {
  getAuthMe,
  ServicesUserResponse,
  getUsers,
} from '@varaha-erp/typescript-sdk'
import { zResponsePaginatedResponse } from '@varaha-erp/typescript-sdk/zod.gen'
import { AuthenticatedClient } from '@/lib/api-client'

// GET CURRENT USER
const fetchUser = async (): Promise<ServicesUserResponse | null> => {
  const client = AuthenticatedClient()
  const { data, error } = await getAuthMe({
    client: client,
  })

  if (error) {
    throw error
  }
  return data?.data ?? null
}

// GET ALL USERS
const fetchUsers = async (): Promise<z.infer<
  typeof zResponsePaginatedResponse
> | null> => {
  const client = AuthenticatedClient()
  const { data, error } = await getUsers({
    client: client,
    query: {
      page: 1,
      page_size: 10,
    },
  })

  if (error) {
    throw error
  }
  return data ?? null
}

// GET CURRENT USER
export const useUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: fetchUser,
  })
}

// GET ALL USERS
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  })
}
