import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/procurement/quotations/$id/items/add'
)({
  component: QuotationItemsFormAddRoute,
})

function QuotationItemsFormAddRoute() {
  return <div>QuotationItemsFormAddRoute</div>
}
