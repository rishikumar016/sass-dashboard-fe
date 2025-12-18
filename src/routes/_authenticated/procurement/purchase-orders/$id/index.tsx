import { createFileRoute } from '@tanstack/react-router'

import { PoFormEditRoute } from '@/features/procurement/purchase-orders/components/po-form/edit'

export const Route = createFileRoute(
  '/_authenticated/procurement/purchase-orders/$id/'
)({
  component: PoFormEditRoute,
})
