import { useMutation, type UseMutationResult } from '@tanstack/react-query'
import { AuthClient } from '@/lib/api-client'

type RegisterInput = {
  fullName: string
  email: string
  password: string
  employee_id?: string
  department_id?: string | undefined
}

type AuthTokens = {
  access_token: string
  refresh_token: string
  expires_at: string
}

const register = async ({
  fullName,
  email,
  password,
  employee_id,
  department_id,
}: RegisterInput): Promise<AuthTokens> => {
  const client = AuthClient()
  const { data } = await client.authentication.postAuthRegister({
    full_name: fullName,
    email,
    password,
    employee_id: employee_id || undefined,
    department_id: department_id || undefined,
  })
  return {
    access_token: data.data?.access_token!,
    refresh_token: data.data?.refresh_token!,
    expires_at: data.data?.expires_at!,
  }
}

export function useSignUp() {
  return useMutation<AuthTokens, Error, RegisterInput>({
    mutationFn: register,
  }) satisfies UseMutationResult<AuthTokens, Error, RegisterInput>
}
