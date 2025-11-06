import { useAuthStore } from '@/stores/auth-store'
import { AuthClient } from '@/lib/api-client'
import { postAuthRefresh } from '@varaha-erp/typescript-sdk'

let refreshInFlight: Promise<boolean> | null = null

export async function refreshAccessToken(): Promise<boolean> {
  // CHECK IF REFRESH IN FLIGHT
  if (refreshInFlight) return refreshInFlight

  refreshInFlight = (async () => {
    // GET AUTH STORE
    const {
      refreshToken,
      setAccessToken,
      setRefreshToken,
      setExpiresAt,
      setUser,
    } = useAuthStore.getState().auth

    // CHECK IF REFRESH TOKEN IS PRESENT
    if (!refreshToken) {
      refreshInFlight = null
      return false
    }

    // REFRESH ACCESS TOKEN
    try {
      const client = AuthClient()

      const { data } = await postAuthRefresh({
        client: client,
        body: { refresh_token: refreshToken },
      })

      // GET BODY
      const body = (data as any)?.data ?? data

      if (!body?.access_token)
        throw new Error('No access token in refresh response')

      // UPDATE AUTH STORE
      setAccessToken(body.access_token)
      setRefreshToken(body.refresh_token)
      setExpiresAt(body.expires_at)
      setUser(body.user)

      // CLEAR REFRESH IN FLIGHT
      refreshInFlight = null
      return true
    } catch {
      // CLEAR REFRESH IN FLIGHT
      refreshInFlight = null
      return false
    }
  })()

  // RETURN REFRESH IN FLIGHT
  return refreshInFlight
}
