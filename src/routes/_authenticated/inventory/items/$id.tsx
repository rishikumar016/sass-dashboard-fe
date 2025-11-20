import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { InventoryItemFormRoute } from '@/features/inventory/items/components/item-form'

const routeSchema = z.object({
  type: z.enum(['add', 'edit']).optional().catch('add'),
})

export const Route = createFileRoute('/_authenticated/inventory/items/$id')({
  component: InventoryItemFormRoute,
  validateSearch: routeSchema,
})
