import { createFileRoute } from '@tanstack/react-router'

import { PurchaseOrderItems } from '@/features/procurement/quotations/components/items'

export const Route = createFileRoute(
  '/_authenticated/procurement/grns/$id/lines/'
)({
  component: PurchaseOrderItems,
})
