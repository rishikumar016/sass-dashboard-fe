import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'

import { PurchaseOrdersPage } from '@/features/procurement/purchase-orders'

export const purchaseOrderSchema = z.object({
  view: z.enum(['list', 'grid']).optional().catch('list'),
  tab: z
    .enum(['overview', 'purchase-order-list'])
    .optional()
    .catch('overview')
    .default('overview'),
})

export const Route = createFileRoute(
  '/_authenticated/procurement/purchase-orders/'
)({
  component: PurchaseOrdersPage,
  validateSearch: purchaseOrderSchema,
})
