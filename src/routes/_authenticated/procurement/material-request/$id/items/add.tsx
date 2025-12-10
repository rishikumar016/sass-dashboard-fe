import { createFileRoute } from '@tanstack/react-router'

import { MaterialRequestItemsFormAddRoute } from '@/features/procurement/material-request/items/components/add'

export const Route = createFileRoute(
  '/_authenticated/procurement/material-request/$id/items/add'
)({
  component: MaterialRequestItemsFormAddRoute,
})
