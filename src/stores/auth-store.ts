import { create } from 'zustand'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

const ACCESS_TOKEN = 'verp_access_token' // life 24 hours
const REFRESH_TOKEN = 'verp_refresh_token' // life 7 days
const EXPIRES_AT = 'verp_expires_at'

interface User {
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

export interface AuthState {
  auth: {
    user: User | null
    setUser: (user: User | null) => void
    accessToken: string
    setAccessToken: (accessToken: string) => void
    resetAccessToken: () => void
    refreshToken: string
    setRefreshToken: (refreshToken: string) => void
    resetRefreshToken: () => void
    expiresAt: string
    setExpiresAt: (expiresAt: string) => void
    reset: () => void
    hasPermission: (perm: string) => boolean
    hasRole: (roleName: string) => boolean
  }
}

export const useAuthStore = create<AuthState>()((set, get) => {
  const cookieState = getCookie(ACCESS_TOKEN)
  const initToken = cookieState ?? ''
  const cookieRefresh = getCookie(REFRESH_TOKEN)
  const initRefresh = cookieRefresh ?? ''
  const cookieExpires = getCookie(EXPIRES_AT)
  const initExpires = cookieExpires ?? ''
  return {
    auth: {
      user: null,
      setUser: (user) =>
        set((state) => ({ ...state, auth: { ...state.auth, user } })),
      accessToken: initToken,
      setAccessToken: (accessToken) =>
        set((state) => {
          if (accessToken)
            setCookie(ACCESS_TOKEN, accessToken, 24 * 60 * 60) // 24 hours
          else removeCookie(ACCESS_TOKEN)
          return {
            ...state,
            auth: { ...state.auth, accessToken: accessToken || '' },
          }
        }),
      resetAccessToken: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN)
          return { ...state, auth: { ...state.auth, accessToken: '' } }
        }),
      refreshToken: initRefresh,
      setRefreshToken: (refreshToken) =>
        set((state) => {
          if (refreshToken)
            setCookie(REFRESH_TOKEN, refreshToken, 7 * 24 * 60 * 60) // 7 days
          else removeCookie(REFRESH_TOKEN)
          return {
            ...state,
            auth: { ...state.auth, refreshToken: refreshToken || '' },
          }
        }),
      resetRefreshToken: () =>
        set((state) => {
          removeCookie(REFRESH_TOKEN)
          return { ...state, auth: { ...state.auth, refreshToken: '' } }
        }),
      expiresAt: initExpires,
      setExpiresAt: (expiresAt) =>
        set((state) => {
          if (expiresAt) setCookie(EXPIRES_AT, expiresAt)
          else removeCookie(EXPIRES_AT)
          return {
            ...state,
            auth: { ...state.auth, expiresAt: expiresAt || '' },
          }
        }),
      reset: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN)
          removeCookie(REFRESH_TOKEN)
          removeCookie(EXPIRES_AT)
          return {
            ...state,
            auth: {
              ...state.auth,
              user: null,
              accessToken: '',
              refreshToken: '',
              expiresAt: '',
            },
          }
        }),

      hasPermission: (perm: string) => {
        const user = get().auth.user
        return user?.role?.permissions?.includes(perm) ?? false
      },
      hasRole: (roleName: string) => {
        const user = get().auth.user
        return user?.role?.name === roleName
      },
    },
  }
})
