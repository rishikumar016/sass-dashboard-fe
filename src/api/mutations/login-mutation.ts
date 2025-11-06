// hooks/useLogin.ts
import { useMutation } from '@tanstack/react-query'
import {
  postAuthLogin,
  ServicesLoginRequest,
  PostAuthLoginResponse,
} from '@varaha-erp/typescript-sdk'
import { AuthClient } from '@/lib/api-client'

const login = async ({
  email,
  password,
}: ServicesLoginRequest): Promise<PostAuthLoginResponse> => {
  const client = AuthClient()
  const { data, error } = await postAuthLogin({
    client: client,
    body: { email, password },
  })

  if (error) {
    throw error
  }
  return data
}

export function useLogin() {
  return useMutation({
    mutationFn: login,
  })
}
