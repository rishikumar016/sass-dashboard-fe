import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { postAuthLogout, PostAuthLogoutResponse } from '@varaha-erp/typescript-sdk'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { AuthenticatedClient } from '@/lib/api-client'

const Logout = async (): Promise<PostAuthLogoutResponse> => {
  const client = AuthenticatedClient()
  const { data, error } = await postAuthLogout({
    client: client,
  })

  if (error) {
    throw error
  }

  return data
}

export const useLogout = () => {
  const router = useRouter()

  return useMutation({
    mutationFn: Logout,
    onSuccess: () => {
      useAuthStore.getState().auth.reset()
    },
    onError: () => {
      toast.error('Failed to logout')
    },
    onSettled: () => {
      toast.success('Logged out successfully')
      router.navigate({ to: '/sign-in' })
    },
  })
}
