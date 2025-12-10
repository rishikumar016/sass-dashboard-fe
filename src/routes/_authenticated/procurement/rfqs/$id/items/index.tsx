import { createFileRoute } from '@tanstack/react-router'

import { RfqItems } from '@/features/procurement/rfq/components/items'

export const Route = createFileRoute(
  '/_authenticated/procurement/rfqs/$id/items/'
)({
  component: RfqItems,
})
