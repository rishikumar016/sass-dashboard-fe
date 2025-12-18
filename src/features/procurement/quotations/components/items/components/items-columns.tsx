import { type ColumnDef } from '@tanstack/react-table'
import { ModelsPurchaseOrderLine } from 'client'
import { ChevronDown, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { getItemTypeBadgeClass } from '@/constants/item-type-styles'
import { getStatusBadgeClass } from '@/constants/status-styles'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'

import { DataTableRowActions } from './data-table-row-actions'

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData, TValue> {
    title?: string
  }
}

const formatCurrency = (value?: string | number) => {
  if (value === undefined || value === null) return '-'
  const parsed = typeof value === 'string' ? parseFloat(value) : value
  if (Number.isNaN(parsed)) return '-'
  return `₹${parsed.toFixed(2)}`
}

export const purchaseOrderLinesColumns: ColumnDef<ModelsPurchaseOrderLine>[] = [
  {
    id: 'expander',
    header: () => null,
    cell: ({ row }) => (
      <Button
        variant='ghost'
        size='sm'
        onClick={() => row.toggleExpanded()}
        className='h-8 w-8 p-0'
      >
        {row.getIsExpanded() ? (
          <ChevronDown className='h-4 w-4' />
        ) : (
          <ChevronRight className='h-4 w-4' />
        )}
        <span className='sr-only'>Toggle row expanded</span>
      </Button>
    ),
    enableSorting: false,
    enableHiding: false,
    meta: {
      className: 'w-12',
    },
  },
  {
    accessorKey: 'line_number',
    id: 'line_number',
    header: ({ column }) => <DataTableColumnHeader column={column} title='#' />,
    cell: ({ row }) => (
      <span className='font-medium'>{row.original.line_number || '-'}</span>
    ),
    meta: { className: 'max-w-16' },
  },
  {
    accessorKey: 'item.name',
    id: 'item.name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Item Name' />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-36'>{row.original.item?.name ?? '-'}</LongText>
    ),
    meta: { className: 'max-w-36' },
    enableSorting: false,
  },

  {
    id: 'item.is_active',
    accessorFn: (row) => String(row.item?.is_active),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => {
      const statusClass = getStatusBadgeClass(
        row.original.item?.is_active ? 'active' : 'inactive'
      )
      return (
        <Badge variant='outline' className={cn('gap-1.5', statusClass)}>
          {row.original.item?.is_active ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) {
        return true
      }
      const rowValue = row.getValue(id) as string
      return filters.includes(rowValue)
    },
    enableSorting: false,
    meta: {
      title: 'Status',
      className: 'max-w-32',
    },
  },

  {
    accessorKey: 'item.item_type',
    id: 'item.item_type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Variants' />
    ),
    cell: ({ row }) => {
      const itemType = row.getValue('item.item_type') as string

      const typeLabels: Record<string, string> = {
        RAW_MATERIAL: 'Raw Material',
        COMPONENT: 'Component',
        FINISHED_PRODUCT: 'Finished Product',
      }

      return (
        <Badge
          variant='outline'
          className={cn('gap-1.5', getItemTypeBadgeClass(itemType))}
        >
          {typeLabels[itemType]}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) {
        return true
      }
      const rowValue = row.getValue(id) as string
      return filters.includes(rowValue)
    },
    enableSorting: false,
  },

  {
    accessorKey: 'quoted_quantity',
    id: 'quoted_quantity',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Quoted Qty' />
    ),
    cell: ({ row }) => {
      const quantity =
        row.original.quoted_quantity ?? row.original.rfq_item?.quantity
      const uom =
        row.original.unit_of_measure ?? row.original.rfq_item?.unit_of_measure
      return (
        <span className='text-muted-foreground'>
          {quantity ?? '-'} {uom ?? ''}
        </span>
      )
    },
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'unit_price',
    id: 'unit_price',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Quoted Price' />
    ),
    cell: ({ row }) => (
      <span className='text-muted-foreground'>
        {formatCurrency(row.original.unit_price)}
      </span>
    ),
    meta: { className: 'max-w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'total_price',
    id: 'total_price',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Total' />
    ),
    cell: ({ row }) => (
      <span className='text-muted-foreground'>
        {formatCurrency(row.original.total_price)}
      </span>
    ),
    meta: { className: 'max-w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'net_price',
    id: 'net_price',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Net' />
    ),
    cell: ({ row }) => (
      <span className='text-muted-foreground'>
        {formatCurrency(row.original.net_price)}
      </span>
    ),
    meta: { className: 'max-w-32' },
    enableSorting: false,
  },

  {
    accessorKey: 'target_unit_price',
    id: 'target_unit_price',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Target Price' />
    ),
    cell: ({ row }) => {
      const targetPrice = row.original.rfq_item?.target_unit_price
      return (
        <span className='text-muted-foreground'>
          {targetPrice && parseFloat(targetPrice) > 0
            ? formatCurrency(targetPrice)
            : '-'}
        </span>
      )
    },
    meta: { className: 'max-w-32' },
    enableSorting: false,
  },

  {
    accessorKey: 'max_budget_price',
    id: 'max_budget_price',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Max Budget' />
    ),
    cell: ({ row }) => {
      const maxBudget = row.original.rfq_item?.max_budget_price
      return (
        <span className='text-muted-foreground'>
          {maxBudget && parseFloat(maxBudget) > 0
            ? formatCurrency(maxBudget)
            : '-'}
        </span>
      )
    },
    meta: { className: 'max-w-32' },
    enableSorting: false,
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
