import { createFileRoute } from '@tanstack/react-router'

import { RfqFormEditRoute } from '@/features/procurement/rfq/components/rfq-form/edit'

export const Route = createFileRoute('/_authenticated/procurement/rfqs/$id/')({
  component: RfqFormEditRoute,
})
