import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Users } from '@/features/users'
import { PredefinedRoles } from '@/features/users/data/data'
import { requirePermissions } from '@/lib/route-guards'

const usersSearchSchema = z.object({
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

export const Route = createFileRoute('/_authenticated/users/')({
  validateSearch: usersSearchSchema,
  component: Users,
  // Protect route: requires 'user:read' permission
  beforeLoad: requirePermissions('/users'),
})
