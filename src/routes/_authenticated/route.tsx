import { createFileRoute, redirect } from '@tanstack/react-router'
import {
  getAuthMeOptions,
  getAuthMeQueryKey,
} from 'client/@tanstack/react-query.gen'

import { useAuthStore } from '@/stores/auth-store'
import { setupApiClient } from '@/lib/api-client'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/_authenticated')({
  component: AuthenticatedLayout,

  beforeLoad: async ({ context, location }) => {
    const { accessToken, refreshToken } = context.authGet()
    const token = accessToken || refreshToken
    if (!token) {
      throw redirect({ to: '/sign-in', search: { redirect: location.href } })
    }

    // Setup API client with interceptor (only runs once globally)
    setupApiClient()

    // Load user data BEFORE child routes check permissions
    const { setUser } = useAuthStore.getState().auth

    const user = await context.queryClient.ensureQueryData({
      ...getAuthMeOptions(),
      queryKey: getAuthMeQueryKey(),
    })

    if (user.data) {
      setUser(user.data)
    }
  },

  loader: async () => {
    // User is already loaded in beforeLoad, just return it for components that use useLoaderData
    const { user } = useAuthStore.getState().auth

    return { user }
  },
})
