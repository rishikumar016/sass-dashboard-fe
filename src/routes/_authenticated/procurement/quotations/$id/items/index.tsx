import { createFileRoute } from '@tanstack/react-router'

import { QuotationItems } from '@/features/procurement/quotations/components/items'

export const Route = createFileRoute(
  '/_authenticated/procurement/quotations/$id/items/'
)({
  component: QuotationItems,
})
