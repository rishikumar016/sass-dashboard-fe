import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Users } from '@/features/users'
import { PredefinedRoles } from '@/features/users/data/data'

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
  // before load check if the user has the permission to access the users page
  beforeLoad: async ({ context }) => {
    const { user } = context.authGet()
    console.log(user?.role?.name)
    // if (user?.role?.name?.toLowerCase() !== 'superadmin') {
    //   throw redirect({ to: '/' })
    // }
  },
})
