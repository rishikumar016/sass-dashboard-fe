// hooks/useLogin.ts
import { useMutation, UseMutationResult } from '@tanstack/react-query'
import { AuthClient } from '@/lib/api-client'

type LoginInput = {
  email: string
  password: string
}

type AuthTokens = {
  access_token: string
  refresh_token: string
  expires_at: string
}

const login = async ({ email, password }: LoginInput): Promise<AuthTokens> => {
  const client = AuthClient()
  const { data } = await client.authentication.postAuthLogin({
    email,
    password,
  })
  return {
    access_token: data.data?.access_token!,
    refresh_token: data.data?.refresh_token!,
    expires_at: data.data?.expires_at!,
  }
}

export function useLogin() {
  return useMutation<AuthTokens, Error, LoginInput>({
    mutationFn: login,
  }) satisfies UseMutationResult<AuthTokens, Error, LoginInput>
}
