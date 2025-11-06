import { useMutation } from '@tanstack/react-query'
import {
  postAuthRegister,
  ServicesRegisterRequest,
  PostAuthRegisterResponse,
} from '@varaha-erp/typescript-sdk'
import { AuthClient } from '@/lib/api-client'

const register = async (
  body: ServicesRegisterRequest
): Promise<PostAuthRegisterResponse> => {
  const client = AuthClient()
  console.log(body)
  const { data, error } = await postAuthRegister({
    client: client,
    body,
  })

  if (error) {
    throw error
  }

  return data
}

export function useSignUp() {
  return useMutation({
    mutationFn: register,
  })
}
