import { createFileRoute } from '@tanstack/react-router'

import { MaterialRequestItemsFormAddRoute } from '@/features/procurement/material-request/items/components/add'

export const Route = createFileRoute(
  '/_authenticated/procurement/rfqs/$id/items/add'
)({
  component: MaterialRequestItemsFormAddRoute,
})
