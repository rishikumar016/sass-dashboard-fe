import { createFileRoute } from '@tanstack/react-router'

import { QuotationFormAddRoute } from '@/features/procurement/quotations/components/quotations-form/add'

export const Route = createFileRoute(
  '/_authenticated/procurement/quotations/add'
)({
  component: QuotationFormAddRoute,
})
