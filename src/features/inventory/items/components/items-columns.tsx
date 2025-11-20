import { type ColumnDef } from '@tanstack/react-table'
import { ModelsItem } from '@varaha-erp/typescript-sdk'
import { cn } from '@/lib/utils'
import { getItemTypeBadgeClass } from '@/constants/item-type-styles'
import { getStatusBadgeClass } from '@/constants/status-styles'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'
import { DataTableRowActions } from './data-table-row-actions'

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData, TValue> {
    title?: string
  }
}

export const itemsColumns: ColumnDef<ModelsItem>[] = [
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
        className='translate-y-[2px]'
      />
    ),
    meta: {
      className: cn('max-md:sticky start-0 z-10 rounded-tl-[inherit]'),
    },
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label='Select row'
        className='translate-y-[2px]'
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'name',
    id: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Item Name' />
    ),
    cell: ({ row }) => {
      const { name } = row.original
      return <LongText className='max-w-36'>{name}</LongText>
    },
    meta: { className: 'w-36' },
  },
  {
    accessorKey: 'category',
    id: 'category',
    accessorFn: (row) => row.category?.name,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Item Group' />
    ),
    cell: ({ row }) => {
      const categoryName = row.original.category?.name
      return (
        <LongText className='ml-2 w-fit ps-2 text-nowrap'>
          {categoryName || '-'}
        </LongText>
      )
    },
    enableSorting: false,
  },
  {
    id: 'is_active',
    accessorFn: (row) => String(row.is_active),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => {
      const statusClass = getStatusBadgeClass(
        row.original.is_active ? 'active' : 'inactive'
      )
      return (
        <Badge variant='outline' className={cn('gap-1.5', statusClass)}>
          {row.original.is_active ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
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
    accessorKey: 'sku',
    id: 'sku',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='SKU Code' />
    ),
    cell: ({ row }) => (
      <LongText className='ml-2 w-fit ps-2 font-mono text-sm text-nowrap'>
        {row.getValue('sku') || '-'}
      </LongText>
    ),
  },
  {
    accessorKey: 'item_type',
    id: 'item_type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Variants' />
    ),
    cell: ({ row }) => {
      const itemType = row.getValue('item_type') as string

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
    id: 'actions',
    cell: DataTableRowActions,
  },
]
