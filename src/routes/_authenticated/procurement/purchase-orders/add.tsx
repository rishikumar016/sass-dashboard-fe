import { createFileRoute } from '@tanstack/react-router'

import { PoFormAddRoute } from '@/features/procurement/purchase-orders/components/po-form/add'

export const Route = createFileRoute(
  '/_authenticated/procurement/purchase-orders/add'
)({
  component: PoFormAddRoute,
})
