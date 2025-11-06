// lib/apiClient.ts
import { createClient, Client } from '@varaha-erp/typescript-sdk'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { refreshAccessToken } from './auth-refresh'
import { getCookie } from './cookies'

export function AuthClient() {
  return createClient({
    baseUrl: import.meta.env.VITE_API_URL,
    throwOnError: true,
  })
}

export function AuthenticatedClient() {
  const Token = getCookie('verp_access_token')

  const client = createClient({
    baseUrl: import.meta.env.VITE_API_URL,
    headers: { Authorization: `Bearer ${Token}` },
    credentials: 'include',
    throwOnError: true,
  })

  // RESOLVE PATH
  const resolvePath = (obj: any, path: (string | symbol)[]) =>
    path.reduce((acc, key) => (acc == null ? acc : acc[key]), obj)

  // EXAMPLE WHEN WE WILL CALL THE FOLLOWING FUNCTION: client.users.getAll() WILL RETURN client.users.getAll() WHICH IS A FUNCTION WHICH WILL BE EXECUTED WHEN WE CALL IT.

  // resolvePath(client, ['users', 'getAll'])
  // would return client.users.getAll()

  // WRAP CLIENT
  const wrap = (target: Client, path: (string | symbol)[] = []): Client =>
    new Proxy(target, {
      // GET
      get(obj, prop, receiver) {
        // GET VALUE
        const value = Reflect.get(obj, prop, receiver)
        // GET NEXT PATH
        const nextPath = [...path, prop]
        // CHECK IF VALUE IS A FUNCTION
        if (typeof value === 'function') {
          return async (...args: any[]) => {
            try {
              // CALL VALUE WITH ARGS AND RETURN RESULT IF SOMETHING GOES WRONG THROW ERROR
              return await value.apply(obj, args)
            } catch (err: any) {
              // GET STATUS
              const status = err?.error?.code
              // CHECK IF STATUS IS 401

              if (status === 'TOKEN_EXPIRED') {
                toast.error('Unauthorized!')
                useAuthStore.getState().auth.reset()
                const redirect = window.location.href
                window.location.href = `/sign-in?redirect=${encodeURIComponent(redirect)}`
              }

              if (status === 'TOKEN_INVALID') {
                // REFRESH ACCESS TOKEN
                const ok = await refreshAccessToken()
                if (ok) {
                  // GET RETRIED CLIENT
                  const client = AuthenticatedClient()
                  // GET REBOUND
                  const rebound = resolvePath(client, nextPath)
                  if (typeof rebound === 'function') {
                    // CALL REBOUND WITH ARGS AND RETURN RESULT IF SOMETHING GOES WRONG THROW ERROR
                    return await rebound.apply(resolvePath(client, path), args)
                  }
                } else {
                  toast.error('Session expired!')
                  useAuthStore.getState().auth.reset()
                  // const redirect = window.location.href
                  // window.location.href = `/sign-in?redirect=${encodeURIComponent(redirect)}`
                }
              }
              throw err
            }
          }
        }
        // CHECK IF VALUE IS AN OBJECT AND RETURN WRAPPED VALUE
        if (value && typeof value === 'object') return wrap(value, nextPath)
        // RETURN VALUE
        return value
      },
    })

  // RETURN WRAPPED BASE
  return wrap(client)
}
