import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { ModelsPurchaseOrder } from 'client/types.gen'
import { ChevronDown, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'

import { DataTableRowActions } from './data-table-row-actions'
import { PoStatusBadge } from './po-status-badge'

export const poListColumns: ColumnDef<ModelsPurchaseOrder>[] = [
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
    accessorKey: 'po_number',
    id: 'po_number',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='PO Number' />
    ),
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        <span className='font-mono text-sm font-medium'>
          {row.getValue('po_number')}
        </span>
      </div>
    ),
    meta: { className: 'max-w-44' },
  },
  {
    accessorKey: 'vendor.name',
    id: 'vendor_name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Vendor' />
    ),
    cell: ({ row }) => {
      const vendor = row.original.vendor
      return <LongText className='max-w-48'>{vendor?.name || '-'}</LongText>
    },
    meta: { className: 'max-w-48' },
  },
  {
    accessorKey: 'status',
    id: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => <PoStatusBadge status={row.getValue('status')} />,
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('status'))
    },
    enableSorting: false,
    meta: { title: 'Status', className: 'max-w-36' },
  },
  {
    accessorKey: 'total_amount',
    id: 'total_amount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Total Amount' />
    ),
    cell: ({ row }) => {
      const amount = row.getValue('total_amount') as string
      const currency = row.original.currency || 'INR'
      const parsedAmount = parseFloat(amount || '0')

      return (
        <div className='ml-4 font-medium'>
          {parsedAmount > 0
            ? `${currency} ${parsedAmount.toLocaleString('en-IN')}`
            : '-'}
        </div>
      )
    },
    meta: { className: 'w-36' },
    enableSorting: false,
  },

  {
    accessorKey: 'po_date',
    id: 'po_date',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='PO Date' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('po_date') as string
      if (!date) return '-'

      const poDate = new Date(date)
      return <span>{format(poDate, 'dd MMM yyyy')}</span>
    },
    meta: { className: 'w-36' },
    enableSorting: false,
  },

  {
    accessorKey: 'delivery_date',
    id: 'delivery_date',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Delivery Date' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('delivery_date') as string
      if (!date) return '-'

      const deliveryDate = new Date(date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const status = row.original.status
      const isOverdue =
        deliveryDate < today &&
        !['RECEIVED', 'CLOSED', 'CANCELLED'].includes(status || '')

      return (
        <div className='flex items-center gap-2'>
          <span className={cn(isOverdue && 'font-medium text-rose-600')}>
            {format(deliveryDate, 'dd MMM yyyy')}
          </span>
          {isOverdue && (
            <Badge
              variant='outline'
              className='border-rose-500/30 bg-rose-500/15 text-rose-600'
            >
              OVERDUE
            </Badge>
          )}
        </div>
      )
    },
    meta: { className: 'w-36' },
    enableSorting: false,
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
