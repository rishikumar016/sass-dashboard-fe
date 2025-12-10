import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'

import { QuotationsPage } from '@/features/procurement/quotations'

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
