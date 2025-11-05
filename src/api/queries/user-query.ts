import { useQuery } from '@tanstack/react-query'
import { getAuthMe, ServicesUserResponse } from '@varaha/erp-client'
import { AuthenticatedClient } from '@/lib/api-client'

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

export const useUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: fetchUser,
    retry: 2,
  })
}
