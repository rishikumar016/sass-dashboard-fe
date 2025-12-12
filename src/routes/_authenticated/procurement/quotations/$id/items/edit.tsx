import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/procurement/quotations/$id/items/edit'
)({
  component: QuotationItemsFormEditRoute,
})

function QuotationItemsFormEditRoute() {
  return <div>QuotationItemsFormEditRoute</div>
}
