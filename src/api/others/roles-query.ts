import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { ModelsRole } from '@varaha-erp/typescript-sdk/types.gen'
import { getCookie } from '@/lib/cookies'

interface GetAllRolesResponseData {
  data: ModelsRole[]
}

// Fetch function using axios
async function fetchRoles(): Promise<GetAllRolesResponseData> {
  const token = getCookie('verp_access_token')

  const response = await axios.get<GetAllRolesResponseData>(
    `${import.meta.env.VITE_API_URL}/roles`,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return response.data
}

// Hook
export function useRoles() {
  return useQuery<GetAllRolesResponseData>({
    queryFn: fetchRoles,
    queryKey: ['roles'],
  })
}
