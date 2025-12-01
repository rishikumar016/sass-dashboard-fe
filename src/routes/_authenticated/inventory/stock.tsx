import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { StockManagement } from '@/features/inventory/stock-global'

const stockSchema = z.object({
  item_id: z.string().optional().catch(''),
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
  location_id: z.string().optional(),
  transaction_type: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/inventory/stock')({
  component: StockManagement,
  validateSearch: stockSchema,
})
