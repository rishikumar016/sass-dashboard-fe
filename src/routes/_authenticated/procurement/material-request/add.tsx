import { createFileRoute } from '@tanstack/react-router'

import { MaterialRequestFormAddRoute } from '@/features/procurement/material-request/components/material-request-form/add'

export const Route = createFileRoute(
  '/_authenticated/procurement/material-request/add'
)({
  component: MaterialRequestFormAddRoute,
})
