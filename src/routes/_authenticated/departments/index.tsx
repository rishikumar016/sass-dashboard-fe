import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Departments } from '@/features/departments'
import { PredefinedRoles } from '@/features/departments/data/data'
import { requirePermissions } from '@/lib/route-guards'

const departmentsSearchSchema = z.object({
  page: z.number().optional().catch(1),
  pageSize: z.number().optional().catch(10),
  // Facet filters
  status: z
    .array(z.union([z.literal('active'), z.literal('inactive')]))
    .optional()
    .catch([]),
  role: z
    .array(
      z.enum(
        PredefinedRoles.map(
          (r) => r.value as (typeof PredefinedRoles)[number]['value']
        )
      )
    )
    .optional()
    .catch([]),
  // Per-column text filter (example for full name)
  full_name: z.string().optional().catch(''),
})

export const Route = createFileRoute('/_authenticated/departments/')({
  validateSearch: departmentsSearchSchema,
  component: Departments,
  // Protect route: requires 'department:read' permission
  beforeLoad: requirePermissions('/departments'),
})
