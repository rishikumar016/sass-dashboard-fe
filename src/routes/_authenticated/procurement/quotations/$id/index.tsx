import { createFileRoute } from '@tanstack/react-router'

import { QuotationFormEditRoute } from '@/features/procurement/quotations/components/quotations-form/edit'

export const Route = createFileRoute(
  '/_authenticated/procurement/quotations/$id/'
)({
  component: QuotationFormEditRoute,
})
