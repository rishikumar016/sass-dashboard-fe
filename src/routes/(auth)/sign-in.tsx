import { z } from 'zod'
import { createFileRoute, redirect } from '@tanstack/react-router'

import { SignIn } from '@/features/auth/sign-in'

const searchSchema = z.object({
  redirect: z.string().optional(),
})

export const Route = createFileRoute('/(auth)/sign-in')({
  component: SignIn,
  validateSearch: searchSchema,

  beforeLoad: async ({ context }) => {
    const { refreshToken: token, accessToken } = context.authGet()
    if (token !== '' || accessToken !== '') {
      throw redirect({ to: '/' })
    }
  },
})
