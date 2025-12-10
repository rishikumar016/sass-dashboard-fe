import { createFileRoute } from '@tanstack/react-router'

import { MaterialRequestFormEditRoute } from '@/features/procurement/material-request/components/material-request-form/edit'

export const Route = createFileRoute(
  '/_authenticated/procurement/material-request/$id/'
)({
  component: MaterialRequestFormEditRoute,
})
