import { createFileRoute } from '@tanstack/react-router'

import { requirePermissions } from '@/lib/route-guards'
import { Settings } from '@/features/settings'

export const Route = createFileRoute('/_authenticated/settings')({
  component: Settings,
  // Protect route: requires 'settings:read' permission
  beforeLoad: requirePermissions('/settings'),
})
