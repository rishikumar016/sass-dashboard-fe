import { createFileRoute } from '@tanstack/react-router'
import { Settings } from '@/features/settings'
import { requirePermissions } from '@/lib/route-guards'

export const Route = createFileRoute('/_authenticated/settings')({
  component: Settings,
  // Protect route: requires 'settings:read' permission
  beforeLoad: requirePermissions('/settings'),
})
