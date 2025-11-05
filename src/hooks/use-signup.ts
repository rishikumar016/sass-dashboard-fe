import { useMutation } from '@tanstack/react-query'
import { AuthClient } from '@/lib/api-client'

type RegisterInput = {
  fullName: string
  email: string
  password: string
  employeeId?: string
  departmentId?: string | undefined
}

export function useSignUp() {
  return useMutation({
    mutationFn: async ({
      fullName,
      email,
      password,
      employeeId,
      departmentId,
    }: RegisterInput) => {
      const client = AuthClient()
      // Align request payload keys to backend expectations
      const payload = {
        full_name: fullName,
        email,
        password,
        employee_id: employeeId || undefined,
        department_id: departmentId || undefined,
      }

      // Prefer typed client if available; fallback to generic fetch-like endpoint
      if ((client as any).authentication?.postAuthRegister) {
        return (client as any).authentication.postAuthRegister(payload)
      }

      // Fallback path if generator didn't include the convenience method
      const res = await fetch(
        `${(client as any).BASE ?? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1')}/auth/register`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )
      if (!res.ok) throw new Error('Registration failed')
      return res.json()
    },
  })
}
