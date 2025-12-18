import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'

import { GRNsPage } from '@/features/procurement/grn'

export const grnSchema = z.object({
  view: z.enum(['list', 'grid']).optional().catch('list'),
  tab: z
    .enum(['overview', 'grn-list'])
    .optional()
    .catch('overview')
    .default('overview'),
})

export const Route = createFileRoute('/_authenticated/procurement/grns/')({
  component: GRNsPage,
  validateSearch: grnSchema,
})
