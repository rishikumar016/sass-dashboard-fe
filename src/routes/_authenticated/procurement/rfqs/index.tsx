import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'

import { RFQPage } from '@/features/procurement/rfq'

export const rfqSchema = z.object({
  view: z.enum(['list', 'grid']).optional().catch('list'),
  tab: z
    .enum(['overview', 'rfq-list'])
    .optional()
    .catch('overview')
    .default('overview'),
})

export const Route = createFileRoute('/_authenticated/procurement/rfqs/')({
  validateSearch: rfqSchema,
  component: RFQPage,
})
