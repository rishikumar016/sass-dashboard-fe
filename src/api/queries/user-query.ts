import { useQuery } from '@tanstack/react-query'
import { AuthenticatedClient } from '@/lib/api-client'

type User = {
  id: string
  full_name: string
  email: string
  employee_id: string
  role: {
    id: string
    name: string
    permissions: string[]
  }
  status: string
  created_at: string
}

const fetchUser = async (): Promise<User> => {
  const client = AuthenticatedClient()
  const data = await client.authentication.getAuthMe()
  return data?.data ?? null
}

export const useUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: fetchUser,
    // enabled: !!getCookie('verp_access_token'),
  })
}
