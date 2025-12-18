import { createFileRoute } from '@tanstack/react-router'

import { PoFormEditRoute } from '@/features/procurement/purchase-orders/components/po-form/edit'

export const Route = createFileRoute('/_authenticated/procurement/grns/$id/')({
  component: PoFormEditRoute,
})
