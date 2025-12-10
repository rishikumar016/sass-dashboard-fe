import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'

import { Categories } from '@/features/inventory/categories'

const categoriesSchema = z.object({
  view: z.enum(['list', 'grid']).optional().catch('list'),
  expand: z.boolean().optional().catch(true),
})
export const Route = createFileRoute('/_authenticated/inventory/categories')({
  validateSearch: categoriesSchema,
  component: Categories,
})
