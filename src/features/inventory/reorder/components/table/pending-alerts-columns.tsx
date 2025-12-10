import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { ModelsReorderAlert } from 'client'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Package,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'

import { STATUS_CONFIG } from '../../constant/alert-configs'
import { PRIORITY_STYLES } from '../../constant/priority-styles'
import { PendingAlertsRowActions } from './pending-alerts-row-actions'

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData, TValue> {
    title?: string
  }
}

export const pendingAlertsColumns: ColumnDef<ModelsReorderAlert>[] = [
  {
    accessorKey: 'item.sku',
    id: 'sku',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='SKU' />
    ),
    cell: ({ row }) => {
      const sku = row.original.item?.sku || '-'
      return (
        <LongText className='max-w-36 font-mono text-sm font-medium'>
          {sku}
        </LongText>
      )
    },
    meta: { className: 'w-36' },
    enableSorting: false,
  },
  {
    accessorKey: 'item.name',
    id: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Item Name' />
    ),
    cell: ({ row }) => {
      const name = row.original.item?.name || '-'
      return <LongText className='max-w-48 font-medium'>{name}</LongText>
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
        <span className='text-muted-foreground ml-4'>
          {recommendedQty !== undefined ? recommendedQty.toLocaleString() : '-'}
        </span>
      )
    },
    meta: { className: 'w-36' },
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
          <Clock className='text-muted-foreground h-3.5 w-3.5' />
          <span className='text-muted-foreground text-sm'>
            {leadTime !== undefined ? `${leadTime} days` : '-'}
          </span>
        </div>
      )
    },
    meta: { className: 'w-28' },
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

      const priorityLower = priority.toLowerCase()
      const styles = PRIORITY_STYLES[priorityLower] || PRIORITY_STYLES.low

      const badgeClassName = cn('w-full gap-1.5', styles.text, styles.bg)

      return (
        <Badge variant='outline' className={badgeClassName}>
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
    accessorKey: 'status',
    id: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => {
      const status = row.getValue('status') as string | undefined
      if (!status) return '-'

      const statusConfig = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING

      const badgeClassName = cn(
        'w-full gap-1.5',
        statusConfig.className,
        statusConfig.bg
      )

      return (
        <Badge variant='outline' className={badgeClassName}>
          {statusConfig.label}
        </Badge>
      )
    },

    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'alerted_at',
    id: 'alerted_at',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Alerted At' />
    ),
    cell: ({ row }) => {
      const alertedAt = row.getValue('alerted_at') as string | undefined
      if (!alertedAt) return '-'

      try {
        const date = new Date(alertedAt)
        if (Number.isNaN(date.getTime())) return '-'
        return format(date, 'dd MMM yyyy HH:mm')
      } catch {
        return '-'
      }
    },
    meta: { className: 'w-40' },
    enableSorting: true,
  },
  {
    id: 'actions',
    header: () => <div className='text-right'>Actions</div>,
    cell: PendingAlertsRowActions,
  },
]
