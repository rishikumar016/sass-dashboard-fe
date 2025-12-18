import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { ModelsGoodsReceiptNote } from 'client'
import { ChevronDown, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'

import { DataTableRowActions } from './data-table-row-actions'
import { GrnStatusBadge } from './grn-status-badge'

export const grnsListColumns: ColumnDef<ModelsGoodsReceiptNote>[] = [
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
    accessorKey: 'grn_number',
    id: 'grn_number',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='GRN Number' />
    ),
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        <span className='font-mono text-sm font-medium'>
          {row.getValue('grn_number')}
        </span>
      </div>
    ),
    meta: { className: 'max-w-44' },
  },
  {
    accessorKey: 'purchase_order',
    id: 'po_info',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Purchase Order' />
    ),
    cell: ({ row }) => {
      const po = row.original.purchase_order
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='font-mono text-sm font-medium'>
            {po?.po_number || '-'}
          </span>
        </div>
      )
    },
    enableSorting: false,
    meta: { className: 'max-w-40' },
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
    cell: ({ row }) => <GrnStatusBadge status={row.getValue('status')} />,
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('status'))
    },
    enableSorting: false,
    meta: { title: 'Status', className: 'max-w-40' },
  },
  {
    accessorKey: 'total_received_qty',
    id: 'total_received_qty',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Received Qty' />
    ),
    cell: ({ row }) => {
      const qty = row.getValue('total_received_qty') as string
      return (
        <div className='font-medium'>
          {parseFloat(qty || '0').toLocaleString('en-IN')}
        </div>
      )
    },
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'grn_date',
    id: 'grn_date',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='GRN Date' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('grn_date') as string
      if (!date) return '-'

      const grnDate = new Date(date)
      return <span>{format(grnDate, 'dd MMM yyyy')}</span>
    },
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'received_at_location.name',
    id: 'location',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Location' />
    ),
    cell: ({ row }) => {
      const location = row.original.received_at_location
      return <LongText className='max-w-36'>{location?.name || '-'}</LongText>
    },
    meta: { className: 'max-w-36' },
    enableSorting: false,
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
