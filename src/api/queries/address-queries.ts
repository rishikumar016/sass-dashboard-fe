import axios from 'axios'
import { useQuery } from '@tanstack/react-query'

const fetchAddress = async (): Promise<any> => {
  const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/addresses`)
  return response.data.data
}

export const useAddress = () => {
  return useQuery({
    queryKey: ['addresses'],
    queryFn: () => fetchAddress(),
  })
}
