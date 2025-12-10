import { QuotationsPage } from '@/features/procurement/quotations'
import { createFileRoute } from '@tanstack/react-router'
import z from 'zod'


export const quotationsSchema = z.object({
  view: z.enum(['list', 'grid']).optional().catch('list'),
  tab: z
    .enum(['overview', 'quotation-list'])
    .optional()
    .catch('overview')
    .default('overview'),
})

export const Route = createFileRoute('/_authenticated/procurement/quotations/')(
  {
    validateSearch: quotationsSchema,
    component: QuotationsPage,
  }
)
