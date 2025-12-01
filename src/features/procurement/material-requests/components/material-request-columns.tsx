import { type ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Flame, ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'
import { MaterialRequestStatusBadge } from './material-request-status-badge'
import { MaterialRequestPriorityBadge } from './material-request-priority-badge'
import { MaterialRequestTypeBadge } from './material-request-type-badge'
import { DataTableRowActions } from './data-table-row-actions'

// Mock type - replace with actual type from client
interface MaterialRequest {
  id: string
  request_number: string
  title: string
  status: string
  priority: string
  type: string
  required_by_date: string
  requested_date: string
  fulfillment_percent: number
  department?: {
    name: string
  }
  requested_by_user?: {
    full_name: string
  }
  is_urgent?: boolean
  items?: Array<{ id: string }>
}

export const materialRequestColumns: ColumnDef<MaterialRequest>[] = [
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
  // {
  //   id: 'select',
  //   header: ({ table }) => (
  //     <Checkbox
  //       checked={
  //         table.getIsAllPageRowsSelected() ||
  //         (table.getIsSomePageRowsSelected() && 'indeterminate')
  //       }
  //       onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
  //       aria-label='Select all'
  //       className='translate-y-0.5'
  //     />
  //   ),
  //   cell: ({ row }) => (
  //     <Checkbox
  //       checked={row.getIsSelected()}
  //       onCheckedChange={(value) => row.toggleSelected(!!value)}
  //       aria-label='Select row'
  //       className='translate-y-0.5'
  //     />
  //   ),
  //   enableSorting: false,
  //   enableHiding: false,
  //   meta: {
  //     className: cn('max-md:sticky start-0 z-10'),
  //   },
  // },
  {
    accessorKey: 'request_number',
    id: 'request_number',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Request #' />
    ),
    cell: ({ row }) => (
      <div className='flex items-center gap-2'>
        {row.original.is_urgent && (
          <Flame size={16} className='shrink-0 text-rose-600' />
        )}
        <span className='font-mono text-sm font-medium'>
          {row.getValue('request_number')}
        </span>
      </div>
    ),
    meta: { className: 'w-40' },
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
    accessorKey: 'status',
    id: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => (
      <MaterialRequestStatusBadge status={row.getValue('status')} />
    ),
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('status'))
    },
    enableSorting: false,
    meta: { title: 'Status' },
  },
  {
    accessorKey: 'priority',
    id: 'priority',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Priority' />
    ),
    cell: ({ row }) => (
      <MaterialRequestPriorityBadge priority={row.getValue('priority')} />
    ),
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('priority'))
    },
    enableSorting: false,
    meta: { title: 'Priority' },
  },
  {
    accessorKey: 'type',
    id: 'type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Type' />
    ),
    cell: ({ row }) => (
      <MaterialRequestTypeBadge type={row.getValue('type')} />
    ),
    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) return true
      return filters.includes(row.getValue('type'))
    },
    enableSorting: false,
    meta: { title: 'Type' },
  },
  {
    accessorKey: 'required_by_date',
    id: 'required_by_date',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Required By' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('required_by_date') as string
      if (!date) return '-'
      
      const requiredDate = new Date(date)
      const today = new Date()
      const isOverdue = requiredDate < today && 
        !['FULFILLED', 'CANCELLED'].includes(row.original.status)
      
      return (
        <div className='flex items-center gap-2'>
          <span className={cn(isOverdue && 'text-rose-600 font-medium')}>
            {format(requiredDate, 'dd MMM yyyy')}
          </span>
          {isOverdue && (
            <Badge variant='outline' className='bg-rose-500/15 text-rose-600 border-rose-500/30'>
              OVERDUE
            </Badge>
          )}
        </div>
      )
    },
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
