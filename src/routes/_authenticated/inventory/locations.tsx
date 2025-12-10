import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'

import { Locations } from '@/features/inventory/locations'

const locationsSchema = z.object({
  view: z.enum(['list', 'grid']).optional().catch('list'),
})

export const Route = createFileRoute('/_authenticated/inventory/locations')({
  validateSearch: locationsSchema,
  component: Locations,
})
