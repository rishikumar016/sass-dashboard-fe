import { createFileRoute } from '@tanstack/react-router'

import { RfqFormAddRoute } from '@/features/procurement/rfq/components/rfq-form/add'

export const Route = createFileRoute('/_authenticated/procurement/rfqs/add')({
  component: RfqFormAddRoute,
})
