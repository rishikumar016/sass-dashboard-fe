import { createFileRoute } from '@tanstack/react-router'

import { ForbiddenError } from '@/features/errors/forbidden'

export const Route = createFileRoute('/forbidden')({
  component: ForbiddenError,
})
