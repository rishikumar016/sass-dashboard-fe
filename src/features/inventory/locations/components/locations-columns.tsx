import { format, isSameMonth, isSameYear } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { ModelsLocation } from '@varaha-erp/typescript-sdk'
import { cn } from '@/lib/utils'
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

export const locationsColumns: ColumnDef<ModelsLocation>[] = [
  {
    accessorKey: 'name',
    id: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Name' />
    ),
    cell: ({ row }) => {
      const { name } = row.original

      return (
        <div className='flex items-center gap-2'>
          <span
            className='shrink-0'
            style={{ width: `${row.depth * 1.25}rem` }}
          />

          <LongText className='max-w-36'>{name}</LongText>
        </div>
      )
    },
    meta: { className: 'w-36' },
    enableSorting: false,
  },
  {
    accessorKey: 'code',
    id: 'code',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Code' />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-36 ps-2 font-mono text-sm text-nowrap'>
        {row.getValue('code') || '-'}
      </LongText>
    ),
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'type',
    id: 'type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Type' />
    ),
    cell: ({ row }) => (
      <Badge variant='outline' className='gap-1.5'>
        {row.getValue('type') || '-'}
      </Badge>
    ),
    meta: { className: 'w-32' },
    enableSorting: false,
  },
  {
    accessorKey: 'address',
    id: 'address',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Address' />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-36 ps-2 text-nowrap'>
        {row.getValue('address') || '-'}
      </LongText>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'capacity',
    id: 'capacity',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Capacity' />
    ),
    cell: ({ row }) => {
      const capacity = row.getValue('capacity') as number | undefined
      return (
        <span className='max-w-36 ps-2 text-nowrap'>
          {capacity !== undefined ? capacity.toLocaleString() : '-'}
        </span>
      )
    },
    enableSorting: false,
  },
  {
    accessorKey: 'description',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Description' />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-36 ps-2 text-nowrap'>
        {row.getValue('description') || '-'}
      </LongText>
    ),
    enableSorting: false,
  },
  {
    id: 'is_active',
    accessorFn: (row) => String(row.is_active),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => (
      <Badge
        variant='outline'
        className={cn(
          'gap-1.5',
          getStatusBadgeClass(row.original.is_active ? 'active' : 'inactive')
        )}
      >
        {row.original.is_active ? 'Active' : 'Inactive'}
      </Badge>
    ),

    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) {
        return true
      }
      const rowValue = row.getValue('is_active') as string
      return filters.includes(rowValue)
    },
    enableSorting: false,
    meta: {
      title: 'Status',
    },
  },

  {
    accessorKey: 'created_at',
    id: 'created_at',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Created At' />
    ),
    cell: ({ row }) => {
      const createdAt = row.getValue('created_at')
      if (!createdAt) {
        return '-'
      }

      const parsedDate = new Date(createdAt as string)
      if (Number.isNaN(parsedDate.getTime())) {
        return '-'
      }

      const now = new Date()
      const isSameMonthAndYear =
        isSameYear(parsedDate, now) && isSameMonth(parsedDate, now)

      const formatString = isSameMonthAndYear
        ? 'dd MMM hh:mm a'
        : 'dd MMM yyyy hh:mm a'

      return format(parsedDate, formatString)
    },
    enableSorting: false,
  },

  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
