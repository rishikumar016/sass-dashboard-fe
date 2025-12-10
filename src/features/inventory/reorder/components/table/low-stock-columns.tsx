import { type ColumnDef } from '@tanstack/react-table'
import { ServicesLowStockItem } from 'client'
import { TrendingDown } from 'lucide-react'

import { cn } from '@/lib/utils'
import { getItemTypeBadgeClass } from '@/constants/item-type-styles'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData, TValue> {
    title?: string
  }
}

export const reorderItemsColumns: ColumnDef<ServicesLowStockItem>[] = [
  {
    accessorKey: 'sku',
    id: 'sku',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='SKU' />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-36 font-mono text-sm font-medium'>
        {row.getValue('sku') || '-'}
      </LongText>
    ),
    meta: { className: 'w-36' },
    enableSorting: false,
  },
  {
    accessorKey: 'name',
    id: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Name' />
    ),
    cell: ({ row }) => {
      const name = row.getValue('name') as string | undefined
      return <LongText className='max-w-48 font-medium'>{name || '-'}</LongText>
    },
    meta: { className: 'w-48' },
    enableSorting: false,
  },
  {
    accessorKey: 'item_type',
    id: 'item_type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Variants' />
    ),
    cell: ({ row }) => {
      const itemType = row.getValue('item_type') as string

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
    meta: { className: 'w-32' },
    enableSorting: false,
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) {
        return true
      }
      const rowValue = row.getValue('item_type') as string | undefined
      return rowValue ? filters.includes(rowValue) : false
    },
  },
  {
    accessorKey: 'current_stock',
    id: 'current_stock',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Current Stock' />
    ),
    cell: ({ row }) => {
      const currentStock = row.getValue('current_stock') as number | undefined
      return (
        <span className='ml-4 font-medium'>
          {currentStock !== undefined ? currentStock.toLocaleString() : '-'}
        </span>
      )
    },
    meta: { className: 'w-24' },
    enableSorting: false,
  },
  {
    accessorKey: 'reorder_point',
    id: 'reorder_point',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Reorder Point' />
    ),
    cell: ({ row }) => {
      const reorderPoint = row.getValue('reorder_point') as number | undefined
      return (
        <span className='text-muted-foreground ml-4'>
          {reorderPoint !== undefined ? reorderPoint.toLocaleString() : '-'}
        </span>
      )
    },
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'shortage_quantity',
    id: 'shortage_quantity',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Shortage' />
    ),
    cell: ({ row }) => {
      const shortage = row.getValue('shortage_quantity') as number | undefined
      const isShortage = shortage !== undefined && shortage > 0

      const badgeClassName = cn(
        'gap-1.5 ml-3',
        isShortage && 'text-red-400 border-red-500/20 bg-red-500/10'
      )
      return (
        <div className='flex items-center gap-2'>
          <Badge variant='outline' className={badgeClassName}>
            {shortage !== undefined ? shortage.toLocaleString() : '-'}
          </Badge>
        </div>
      )
    },
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'reorder_quantity',
    id: 'reorder_quantity',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Reorder Qty' />
    ),
    cell: ({ row }) => {
      const reorderQty = row.getValue('reorder_quantity') as number | undefined
      return (
        <span className='text-muted-foreground ml-4'>
          {reorderQty !== undefined ? reorderQty.toLocaleString() : '-'}
        </span>
      )
    },
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'lead_time_days',
    id: 'lead_time_days',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Lead Time' />
    ),
    cell: ({ row }) => {
      const leadTime = row.getValue('lead_time_days') as number | undefined
      return (
        <div className='flex items-center gap-1'>
          <TrendingDown className='text-muted-foreground h-3.5 w-3.5' />
          <span className='text-muted-foreground text-sm'>
            {leadTime !== undefined ? `${leadTime} days` : '-'}
          </span>
        </div>
      )
    },
    meta: { className: 'w-28' },
    enableSorting: false,
  },
]
