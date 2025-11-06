import { createFileRoute, redirect } from '@tanstack/react-router'
import { getAuthMe, ServicesUserResponse } from '@varaha-erp/typescript-sdk'
import { useAuthStore } from '@/stores/auth-store'
import { AuthenticatedClient } from '@/lib/api-client'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

// Fetch current user and set it in the store (safe outside React via getState)
const fetchUser = async (): Promise<ServicesUserResponse | void> => {
  const { setUser, refreshToken } = useAuthStore.getState().auth
  if (!refreshToken) return
  const client = AuthenticatedClient()

  const { data, error } = await getAuthMe({
    client: client,
  })

  if (error) {
    throw error
  }

  setUser(data?.data ?? null)
  return data?.data
}

export const Route = createFileRoute('/_authenticated')({
  component: AuthenticatedLayout,

  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ['user'],
      queryFn: fetchUser,
    })
  },

  beforeLoad: async ({ context, location }) => {
    const { accessToken, refreshToken } = context.authGet()
    const token = accessToken || refreshToken
    if (!token) {
      throw redirect({ to: '/sign-in', search: { redirect: location.href } })
    }
  },
})
