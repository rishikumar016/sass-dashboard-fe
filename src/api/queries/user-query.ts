import { useQuery } from '@tanstack/react-query'
import { zGetUsersData } from '@varaha-erp/typescript-sdk/zod.gen'
import {
  getAuthMe,
  ServicesUserResponse,
  getUsers,
  GetUsersResponse,
} from '@varaha/erp-client'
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
const fetchUsers = async (): Promise<GetUsersResponse | null> => {
  const client = AuthenticatedClient()
  const { data, error } = await getUsers({
    client: client,
    query: {
      page: 1,
      page_size: 10,
    },
  })
  console.log(data)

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
