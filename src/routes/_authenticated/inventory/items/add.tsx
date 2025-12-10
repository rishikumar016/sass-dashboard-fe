import { createFileRoute } from '@tanstack/react-router'

import { InventoryItemFormAddRoute } from '@/features/inventory/items/components/item-form/add'

export const Route = createFileRoute('/_authenticated/inventory/items/add')({
  component: InventoryItemFormAddRoute,
})
