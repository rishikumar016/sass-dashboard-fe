import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { ReorderManagementPage } from '@/features/inventory/reorder/reorder-management-page'

const lowStockReportSchema = z.object({
  view: z.enum(['list', 'grid']).optional().catch('list'),
  tab: z
    .enum(['overview', 'pending', 'low-stock', 'below-reorder-point'])
    .optional()
    .catch('overview'),
})

export const Route = createFileRoute(
  '/_authenticated/inventory/reorder-management'
)({
  validateSearch: lowStockReportSchema,
  component: ReorderManagementPage,
})
