import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  postAuthLoginMutation,
  postAuthLogoutMutation,
  postAuthRegisterMutation,
} from 'client/@tanstack/react-query.gen'
import { toast } from 'sonner'

import { useAuthStore } from '@/stores/auth-store'

export function createAuthHooks() {
  const navigate = useNavigate()
  const { auth } = useAuthStore()

  return {
    // LOGOUT
    useLogout: () => {
      return useMutation({
        ...postAuthLogoutMutation(),
        onSuccess: () => {
          useAuthStore.getState().auth.reset()
        },
        onSettled: () => {
          toast.success('Logged out successfully')
          navigate({ to: '/sign-in' })
          window.location.reload()
        },
      })
    },

    // REGISTER
    useRegister: () => {
      return useMutation({
        ...postAuthRegisterMutation(),
        onSuccess: (response) => {
          auth.setAccessToken(response?.data?.access_token!)
          auth.setRefreshToken(response?.data?.refresh_token!)
          auth.setExpiresAt(response?.data?.expires_at!)

          navigate({ to: '/', replace: true })
          toast.success(`Welcome, ${response?.data?.user?.email}!`)
        },
      })
    },
    // LOGIN
    useLogin: () => {
      return useMutation({
        ...postAuthLoginMutation(),
      })
    },
  }
}
