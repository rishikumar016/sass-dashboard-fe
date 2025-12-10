import { createFileRoute } from '@tanstack/react-router'

import { Items } from '@/features/inventory/items'

export const Route = createFileRoute('/_authenticated/inventory/items/')({
  component: Items,
})
