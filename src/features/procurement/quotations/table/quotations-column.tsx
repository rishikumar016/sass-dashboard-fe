import { z } from 'zod'
import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { zPostProcurementQuotationsData } from 'client/zod.gen'
import { ChevronDown, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'

import { DataTableRowActions } from './data-table-row-actions'
import { QuotationStatusBadge } from './quotations-status-badge'

// create the type from the zod schema
type Quotation = z.infer<typeof zPostProcurementQuotationsData>['body'] & {
  id: string
}

export const quotationsListColumns: ColumnDef<Quotation>[] = [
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
    accessorKey: 'quotation_number',
    id: 'quotation_number',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Quotation #' />
    ),
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        <span className='font-mono text-sm font-medium'>
          {row.getValue('quotation_number')}
        </span>
      </div>
    ),
    meta: { className: 'w-44' },
  },
  {
    accessorKey: 'rfq',
    id: 'rfq_info',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='RFQ' />
    ),
    cell: ({ row }) => {
      // @ts-ignore
      const rfq = row.original.rfq
      return (
        <div className='flex flex-col gap-1'>
          <span className='font-mono text-sm font-medium'>
            {rfq?.rfq_number}
          </span>
          <LongText className='text-muted-foreground max-w-48 text-xs'>
            {rfq?.title}
          </LongText>
        </div>
      )
    },
    enableSorting: false,
    meta: { className: 'w-56' },
  },
  {
    accessorKey: 'status',
    id: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => <QuotationStatusBadge status={row.getValue('status')} />,
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('status'))
    },
    enableSorting: false,
    meta: { title: 'Status', className: 'w-40' },
  },
  {
    accessorKey: 'grand_total',
    id: 'grand_total',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Grand Total' />
    ),
    cell: ({ row }) => {
      const amount = row.getValue('grand_total') as string
      const currency = row.original.currency || 'INR'
      return (
        <div className='font-medium'>
          {currency}{' '}
          {parseFloat(amount || '0').toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </div>
      )
    },
    meta: { className: 'w-40' },
  },
  {
    accessorKey: 'valid_until',
    id: 'valid_until',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Valid Until' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('valid_until') as string
      if (!date) return '-'

      const validDate = new Date(date)
      const today = new Date()
      const isExpired = validDate < today

      return (
        <div className='flex items-center gap-2'>
          <span className={cn(isExpired && 'font-medium text-rose-600')}>
            {format(validDate, 'dd MMM yyyy')}
          </span>
          {isExpired && (
            <Badge
              variant='outline'
              className='border-rose-500/30 bg-rose-500/15 text-rose-600'
            >
              EXPIRED
            </Badge>
          )}
        </div>
      )
    },
    meta: { className: 'w-48' },
  },
  // {
  //   id: 'actions',
  //   cell: DataTableRowActions,
  // },
]
