import { type ColumnDef } from '@tanstack/react-table'
import { ChevronDown, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { getItemTypeBadgeClass } from '@/constants/item-type-styles'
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

export const itemsColumns: ColumnDef<any>[] = [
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
    meta: { className: 'w-16' },
  },
  {
    accessorKey: 'item.name',
    id: 'item.name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Item' />
    ),
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <LongText className='max-w-48 font-medium'>
          {row.original.item?.name ?? row.original.item_description ?? '-'}
        </LongText>
        {row.original.item?.sku && (
          <span className='text-muted-foreground font-mono text-xs'>
            {row.original.item.sku}
          </span>
        )}
      </div>
    ),
    meta: { className: 'min-w-48' },
    enableSorting: false,
  },
  {
    accessorKey: 'item.item_type',
    id: 'item.item_type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Type' />
    ),
    cell: ({ row }) => {
      const itemType = row.getValue('item.item_type') as string

      const typeLabels: Record<string, string> = {
        RAW_MATERIAL: 'Raw Material',
        COMPONENT: 'Component',
        FINISHED_PRODUCT: 'Finished Product',
      }

      if (!itemType) return <span className='text-muted-foreground'>-</span>

      return (
        <Badge
          variant='outline'
          className={cn('gap-1.5 text-xs', getItemTypeBadgeClass(itemType))}
        >
          {typeLabels[itemType] || itemType}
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
    meta: { className: 'w-32' },
  },
  {
    accessorKey: 'ordered_quantity',
    id: 'ordered_quantity',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Ordered Qty' />
    ),
    cell: ({ row }) => (
      <span className='font-medium'>
        {row.original.ordered_quantity ?? '-'}{' '}
        <span className='text-muted-foreground text-xs'>
          {row.original.unit_of_measure}
        </span>
      </span>
    ),
    meta: { className: 'w-28' },
    enableSorting: false,
  },
  {
    accessorKey: 'received_quantity',
    id: 'received_quantity',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Received' />
    ),
    cell: ({ row }) => {
      const ordered = parseFloat(row.original.ordered_quantity) || 0
      const received = parseFloat(row.original.received_quantity) || 0
      const isComplete = received >= ordered && ordered > 0

      return (
        <span
          className={cn(
            'font-medium',
            isComplete ? 'text-green-600' : 'text-muted-foreground'
          )}
        >
          {row.original.received_quantity ?? '0'}
        </span>
      )
    },
    meta: { className: 'w-24' },
    enableSorting: false,
  },
  {
    accessorKey: 'unit_price',
    id: 'unit_price',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Unit Price' />
    ),
    cell: ({ row }) => (
      <span className='font-medium'>
        {row.original.unit_price
          ? `₹${parseFloat(row.original.unit_price).toFixed(2)}`
          : '-'}
      </span>
    ),
    meta: { className: 'w-28' },
    enableSorting: false,
  },
  {
    accessorKey: 'tax_rate',
    id: 'tax_rate',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Tax %' />
    ),
    cell: ({ row }) => (
      <span className='text-muted-foreground'>
        {row.original.tax_rate ? `${row.original.tax_rate}%` : '0%'}
      </span>
    ),
    meta: { className: 'w-20' },
    enableSorting: false,
  },
  {
    accessorKey: 'discount_percentage',
    id: 'discount_percentage',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Discount' />
    ),
    cell: ({ row }) => {
      const discount = parseFloat(row.original.discount_percentage) || 0
      return (
        <span
          className={cn(
            discount > 0
              ? 'font-medium text-green-600'
              : 'text-muted-foreground'
          )}
        >
          {discount > 0 ? `${discount}%` : '-'}
        </span>
      )
    },
    meta: { className: 'w-24' },
    enableSorting: false,
  },
  {
    accessorKey: 'line_total',
    id: 'line_total',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Line Total' />
    ),
    cell: ({ row }) => (
      <span className='font-semibold'>
        {row.original.line_total
          ? `₹${parseFloat(row.original.line_total).toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`
          : '-'}
      </span>
    ),
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
