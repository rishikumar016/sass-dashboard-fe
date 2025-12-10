import { createFileRoute, redirect } from '@tanstack/react-router'

import { SignUp } from '@/features/auth/sign-up'

export const Route = createFileRoute('/(auth)/sign-up')({
  component: SignUp,

  beforeLoad: async ({ context }) => {
    const { refreshToken: token, accessToken } = context.authGet()
    if (token !== '' || accessToken !== '') {
      throw redirect({ to: '/' })
    }
  },
})
