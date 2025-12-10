import { type ColumnDef } from '@tanstack/react-table'
import { ModelsMaterialRequestItem } from 'client'

import { cn } from '@/lib/utils'
import { getItemTypeBadgeClass } from '@/constants/item-type-styles'
import { getStatusBadgeClass } from '@/constants/status-styles'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'

import { DataTableRowActions } from './data-table-row-actions'

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData, TValue> {
    title?: string
  }
}

export const itemsColumns: ColumnDef<ModelsMaterialRequestItem>[] = [
  {
    accessorKey: 'item.name',
    id: 'item.name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Item Name' />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-36'>{row.original.item?.name ?? '-'}</LongText>
    ),
    meta: { className: 'w-36' },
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
    accessorKey: 'quantity_requested',
    id: 'quantity_requested',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Qty. Requested' />
    ),
    cell: ({ row }) => (
      <span className='text-muted-foreground ml-6 max-w-24 text-center'>
        {row.getValue('quantity_requested') || '-'}
      </span>
    ),
  },

  {
    accessorKey: 'quantity_approved',
    id: 'quantity_approved',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Qty. Approved' />
    ),
    cell: ({ row }) => (
      <span className='text-muted-foreground ml-6 max-w-24 text-center'>
        {row.getValue('quantity_approved') || '-'}
      </span>
    ),
  },

  {
    accessorKey: 'quantity_issued',
    id: 'quantity_issued',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Qty. Issued' />
    ),
    cell: ({ row }) => (
      <span className='text-muted-foreground ml-6 max-w-24 text-center'>
        {row.getValue('quantity_issued') || '-'}
      </span>
    ),
  },

  {
    // accessorKey: 'fulfillment_percent',
    id: 'fulfillment_percent',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Fulfillment Status' />
    ),

    cell: ({ row }) => {
      const quantityIssued = row.getValue('quantity_issued') as number
      const quantityApproved = row.getValue('quantity_approved') as number
      const fulfillmentStatus =
        quantityApproved > 0 ? (quantityIssued / quantityApproved) * 100 : 0
      return (
        <dd className='mt-1'>
          <div className='flex items-center gap-2'>
            <div className='bg-muted h-2 w-24 overflow-hidden rounded-full'>
              <div
                className='bg-primary h-full transition-all'
                style={{
                  width: `${fulfillmentStatus}%`,
                }}
              />
            </div>
            <span className='text-sm tabular-nums'>
              {fulfillmentStatus.toFixed(0)}%
            </span>
          </div>
        </dd>
      )
    },
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
