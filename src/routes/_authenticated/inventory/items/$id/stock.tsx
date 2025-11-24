import { createFileRoute } from '@tanstack/react-router'
import { StockManagement } from '@/features/inventory/stock'

export const Route = createFileRoute('/_authenticated/inventory/items/$id/stock')({
  component: StockManagement,
})
