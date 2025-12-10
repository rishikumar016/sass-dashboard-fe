import axios from 'axios'
import { redirect } from '@tanstack/react-router'
import { client } from 'client/client.gen'

import { useAuthStore } from '@/stores/auth-store'

let isRefreshing = false

let interceptorId: number | null = null

export const setupApiClient = () => {
  const {
    refreshToken,
    setAccessToken,
    setRefreshToken,
    setExpiresAt,
    setUser,
    reset,
    accessToken,
  } = useAuthStore.getState().auth

  client.setConfig({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  // Remove existing interceptor if any
  if (interceptorId !== null) {
    client.instance.interceptors.response.eject(interceptorId)
  }

  // Add the interceptor only once
  interceptorId = client.instance.interceptors.response.use(
    undefined,
    async (error) => {
      const originalRequest = error.config

      // Check if it's a 401 error and we haven't already tried to refresh
      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return Promise.reject(error)
        }

        originalRequest._retry = true
        isRefreshing = true

        try {
          const { data } = await axios.post(
            import.meta.env.VITE_API_URL + '/auth/refresh',
            {
              refresh_token: refreshToken,
            }
          )

          if (data.data.access_token) {
            setAccessToken(data.data.access_token)
            setRefreshToken(data.data.refresh_token)
            setExpiresAt(data.data.expires_at)
            setUser(data.data.user)

            // Update the Authorization header for future requests
            client.setConfig({
              headers: {
                Authorization: `Bearer ${data.data.access_token}`,
              },
            })

            // Update the failed request's authorization header
            originalRequest.headers.Authorization = `Bearer ${data.data.access_token}`

            // Retry the original request
            return client.instance(originalRequest)
          }
        } catch (refreshError) {
          reset()

          // Redirect to sign-in
          throw redirect({
            to: '/sign-in',
            search: { redirect: location.href },
          })
        } finally {
          isRefreshing = false
        }
      }

      return Promise.reject(error)
    }
  )
}
