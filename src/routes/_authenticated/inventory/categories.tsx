import { createFileRoute } from '@tanstack/react-router'
import { Categories } from '@/features/inventory/categories'
export const Route = createFileRoute('/_authenticated/inventory/categories')({
  component: Categories,
})
