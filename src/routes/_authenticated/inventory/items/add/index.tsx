import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/inventory/items/add/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/inventory/items/add/"!</div>
}
