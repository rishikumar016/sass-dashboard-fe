import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/procurement/material-request/$id/items/add',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      Hello "/_authenticated/procurement/material-request/$id/items/add"!
    </div>
  )
}
