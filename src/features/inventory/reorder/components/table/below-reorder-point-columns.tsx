import { type ColumnDef } from '@tanstack/react-table'
import { ServicesReorderCheckResult } from 'client'
import { AlertTriangle } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'

import { PRIORITY_STYLES } from '../../constant/priority-styles'

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData, TValue> {
    title?: string
  }
}

export const belowReorderPointColumns: ColumnDef<ServicesReorderCheckResult>[] =
  [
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
        <DataTableColumnHeader column={column} title='Item Name' />
      ),
      cell: ({ row }) => {
        const name = row.getValue('name') as string | undefined
        return (
          <LongText className='max-w-48 font-medium'>{name || '-'}</LongText>
        )
      },
      meta: { className: 'w-48' },
      enableSorting: false,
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
      meta: { className: 'w-32' },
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
      accessorKey: 'safety_stock',
      id: 'safety_stock',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Safety Stock' />
      ),
      cell: ({ row }) => {
        const safetyStock = row.getValue('safety_stock') as number | undefined
        return (
          <span className='text-muted-foreground ml-4'>
            {safetyStock !== undefined ? safetyStock.toLocaleString() : '-'}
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
        const reorderQty = row.getValue('reorder_quantity') as
          | number
          | undefined
        return (
          <span className='text-muted-foreground ml-4'>
            {reorderQty !== undefined ? reorderQty.toLocaleString() : '-'}
          </span>
        )
      },
      meta: { className: 'w-32' },
      enableSorting: true,
    },
    {
      accessorKey: 'recommended_order_qty',
      id: 'recommended_order_qty',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Recommended Qty' />
      ),
      cell: ({ row }) => {
        const recommendedQty = row.getValue('recommended_order_qty') as
          | number
          | undefined
        return (
          <span className='text-muted-foreground ml-4 font-medium'>
            {recommendedQty !== undefined
              ? recommendedQty.toLocaleString()
              : '-'}
          </span>
        )
      },
      meta: { className: 'w-36' },
      enableSorting: false,
    },
    {
      accessorKey: 'priority',
      id: 'priority',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Priority' />
      ),
      cell: ({ row }) => {
        const priority = row.getValue('priority') as string | undefined
        if (!priority) return '-'

        const priorityLower = priority.toLowerCase() as
          | 'critical'
          | 'high'
          | 'medium'
          | 'low'
        const styles = PRIORITY_STYLES[priorityLower] || PRIORITY_STYLES.low

        return (
          <Badge
            variant='outline'
            className={cn('w-full gap-1.5', styles.text, styles.bg)}
          >
            {priority.charAt(0) + priority.slice(1).toLowerCase()}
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
        const rowValue = row.getValue('priority') as string | undefined
        return rowValue ? filters.includes(rowValue) : false
      },
    },
    {
      accessorKey: 'has_pending_alert',
      id: 'has_pending_alert',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Alert Status' />
      ),
      cell: ({ row }) => {
        const hasAlert = row.getValue('has_pending_alert') as
          | boolean
          | undefined

        const badgeVariant = hasAlert ? 'default' : 'outline'
        const badgeClassName = cn(
          'gap-1.5',
          hasAlert
            ? 'border-yellow-500/20 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'
            : 'text-muted-foreground'
        )
        return (
          <Badge variant={badgeVariant} className={badgeClassName}>
            {hasAlert ? 'Pending' : 'No Alert'}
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
        const rowValue = String(row.getValue('has_pending_alert'))
        return filters.includes(rowValue)
      },
    },
  ]
