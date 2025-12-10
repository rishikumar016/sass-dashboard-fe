import { createFileRoute } from '@tanstack/react-router'

import { WorkCenterManagement } from '@/features/work-centers/ui'

export const Route = createFileRoute('/_authenticated/work-centers/')({
  component: WorkCenterManagement,
})
