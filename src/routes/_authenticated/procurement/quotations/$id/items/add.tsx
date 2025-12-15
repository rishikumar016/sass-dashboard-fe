import { createFileRoute } from '@tanstack/react-router'

import { QuotationItemsFormAddRoute } from '@/features/procurement/quotations/components/items/components/add'

export const Route = createFileRoute(
  '/_authenticated/procurement/quotations/$id/items/add'
)({
  component: QuotationItemsFormAddRoute,
})
