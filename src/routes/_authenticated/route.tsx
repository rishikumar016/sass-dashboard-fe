import { createFileRoute, redirect } from '@tanstack/react-router'
import {
  getAuthMeOptions,
  getAuthMeQueryKey,
} from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
import { useAuthStore } from '@/stores/auth-store'
import { AuthenticatedClient } from '@/lib/api-client'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/_authenticated')({
  component: AuthenticatedLayout,

  beforeLoad: async ({ context, location }) => {
    const { accessToken, refreshToken } = context.authGet()
    const token = accessToken || refreshToken
    if (!token) {
      throw redirect({ to: '/sign-in', search: { redirect: location.href } })
    }

    // Load user data BEFORE child routes check permissions
    const { setUser } = useAuthStore.getState().auth

    const user = await context.queryClient.ensureQueryData({
      ...getAuthMeOptions({
        client: AuthenticatedClient(),
        baseUrl: import.meta.env.VITE_API_URL,
        throwOnError: true,
      }),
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
