import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/procurement/quotations/$id/items/'
)({
  component: QuotationItemsRoute,
})

function QuotationItemsRoute() {
  return <div>QuotationItemsRoute</div>
}
