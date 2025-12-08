import { z } from 'zod'
import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { zPostProcurementRfqsData } from 'client/zod.gen'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'
import { DataTableRowActions } from './data-table-row-actions'
import { RfqPriorityBadge } from './rfq-priority-badge'
import { RfqStatusBadge } from './rfq-status-badge'
import { RfqTypeBadge } from './rfq-type-badge'

// create the type from the zod schema
type Rfq = z.infer<typeof zPostProcurementRfqsData>['body']

export const rfqListColumns: ColumnDef<Rfq>[] = [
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
    accessorKey: 'rfq_number',
    id: 'rfq_number',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='RFQ Number' />
    ),
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        {row.original.priority === 'HIGH' && (
          <div className='h-2 w-2 animate-pulse rounded-full bg-orange-600' />
        )}
        {row.original.type === 'URGENT' && (
          <div className='h-2 w-2 animate-pulse rounded-full bg-rose-600' />
        )}
        <span className='font-mono text-sm font-medium'>
          {row.getValue('rfq_number')}
        </span>
      </div>
    ),
    meta: { className: 'w-44' },
  },
  {
    accessorKey: 'title',
    id: 'title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Title' />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-64'>{row.getValue('title')}</LongText>
    ),
  },
  {
    accessorKey: 'type',
    id: 'type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Type' />
    ),
    cell: ({ row }) => {
      const type = row.getValue('type') as string
      return <RfqTypeBadge type={type} />
    },
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('type'))
    },
    enableSorting: false,
    meta: { title: 'Type', className: 'w-32' },
  },
  {
    accessorKey: 'status',
    id: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => <RfqStatusBadge status={row.getValue('status')} />,
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('status'))
    },
    enableSorting: false,
    meta: { title: 'Status', className: 'w-32' },
  },
  {
    accessorKey: 'priority',
    id: 'priority',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Priority' />
    ),
    cell: ({ row }) => <RfqPriorityBadge priority={row.getValue('priority')} />,
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('priority'))
    },
    enableSorting: false,
    meta: { title: 'Priority', className: 'w-32' },
  },
  {
    accessorKey: 'quotation_deadline',
    id: 'quotation_deadline',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Quotation Deadline' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('quotation_deadline') as string
      if (!date) return '-'

      const deadlineDate = new Date(date)
      const today = new Date()
      const isOverdue =
        deadlineDate < today &&
        row.original.quotation_deadline &&
        !['AWARDED', 'CLOSED', 'CANCELLED'].includes(
          row.original.quotation_deadline
        )

      return (
        <div className='flex items-center gap-2'>
          <span className={cn(isOverdue && 'font-medium text-rose-600')}>
            {format(deadlineDate, 'dd MMM yyyy')}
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
    meta: { className: 'w-48' },
  },

  // {
  //   id: 'actions',
  //   cell: DataTableRowActions,
  // },
]
