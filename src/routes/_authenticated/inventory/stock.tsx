import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { StockManagement } from '@/features/inventory/stock-global'

const stockSchema = z.object({
  item_id: z.string().optional(),
  tab: z
    .enum([
      'overview',
      'movement',
      'transfer',
      'adjustment',
      'history',
      'current',
    ])
    .optional()
    .catch('overview'),
})

export const Route = createFileRoute('/_authenticated/inventory/stock')({
  component: StockManagement,
  validateSearch: stockSchema,
})
