import { useQueryClient } from '@tanstack/react-query'
import { createUserHooks } from './modules/user'
import { createAuthHooks } from './modules/auth'

export function useApi() {
  const queryClient = useQueryClient()

  return {
    ...createUserHooks(queryClient),
    ...createAuthHooks(),
  }
}

// Export individual modules if needed
export { createUserHooks } from './modules/user'
export { createAuthHooks } from './modules/auth'
