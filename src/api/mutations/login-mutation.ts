// hooks/useLogin.ts
import { useMutation, UseMutationResult } from '@tanstack/react-query'
import { AuthClient } from '@/lib/api-client'

type LoginInput = {
  email: string
  password: string
}

type LoginResult = {
  access_token: string
  refresh_token: string
  expires_at: string
  user?: any
}

const login = async ({ email, password }: LoginInput): Promise<LoginResult> => {
  const client = AuthClient()

  const { data } = await client.authentication.postAuthLogin({
    email,
    password,
  })

  const payload: any = (data as any)?.data ?? data
  return {
    access_token: payload?.access_token ?? payload?.token ?? '',
    refresh_token: payload?.refresh_token ?? '',
    expires_at: payload?.expires_at ?? '',
    user: payload?.user,
  }
}

export function useLogin() {
  return useMutation<LoginResult, Error, LoginInput>({
    mutationFn: login,
  }) satisfies UseMutationResult<LoginResult, Error, LoginInput>
}
