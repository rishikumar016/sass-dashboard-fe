import { createFileRoute } from '@tanstack/react-router'

import { MaterialRequestItems } from '@/features/procurement/material-request/items'

export const Route = createFileRoute(
  '/_authenticated/procurement/material-request/$id/items/'
)({
  component: MaterialRequestItems,
})
