import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'

import { MaterialRequests } from '@/features/procurement/material-request'

export const materialRequestSchema = z.object({
  view: z.enum(['list', 'grid']).optional().catch('list'),
  tab: z
    .enum([
      'overview',
      'list',
      'my-requests',
      'pending-requests',
      'urgent-requests',
    ])
    .optional()
    .catch('overview')
    .default('overview'),
})

export const Route = createFileRoute(
  '/_authenticated/procurement/material-request/'
)({
  validateSearch: materialRequestSchema,
  component: MaterialRequests,
})
