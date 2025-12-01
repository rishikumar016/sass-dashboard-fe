import { type ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Flame } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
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
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label='Select all'
        className='translate-y-0.5'
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label='Select row'
        className='translate-y-0.5'
      />
    ),
    enableSorting: false,
    enableHiding: false,
    meta: {
      className: cn('max-md:sticky start-0 z-10 rounded-tl-[inherit]'),
    },
  },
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
    accessorKey: 'fulfillment_percent',
    id: 'fulfillment_percent',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Fulfillment' />
    ),
    cell: ({ row }) => {
      const percent = (row.getValue('fulfillment_percent') as number) || 0
      return (
        <div className='flex items-center gap-2'>
          <div className='h-2 w-20 overflow-hidden rounded-full bg-muted'>
            <div
              className='h-full bg-primary transition-all'
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className='text-xs text-muted-foreground tabular-nums'>
            {percent}%
          </span>
        </div>
      )
    },
    meta: { className: 'w-32' },
  },
  {
    accessorKey: 'department',
    id: 'department',
    accessorFn: (row) => row.department?.name,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Department' />
    ),
    cell: ({ row }) => {
      const departmentName = row.original.department?.name
      return <span className='text-sm'>{departmentName || '-'}</span>
    },
  },
  {
    accessorKey: 'items',
    id: 'items',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Items' />
    ),
    cell: ({ row }) => {
      const itemCount = row.original.items?.length || 0
      return (
        <span className='text-sm text-muted-foreground'>
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'requested_date',
    id: 'requested_date',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Requested' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('requested_date') as string
      if (!date) return '-'
      return format(new Date(date), 'dd MMM yyyy')
    },
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
