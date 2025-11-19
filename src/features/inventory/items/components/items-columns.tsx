import { type ColumnDef } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsItem } from '@varaha-erp/typescript-sdk'
import { CircleDot } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select'
import { Can } from '@/components/auth/can'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'
import { callTypes } from '../data/data'
import { DataTableRowActions } from './data-table-row-actions'

// Component for Status cell with dropdown (similar to RoleCell)
function StatusCell({ item }: { item: ModelsItem }) {
  const { useUpdateItem } = useApi()
  const { mutateAsync: updateItem } = useUpdateItem()

  const isActive = item.is_active ?? true
  const statusValue = isActive ? 'Active' : 'Inactive'

  const handleStatusChange = (newStatus: string) => {
    if (!item.id) return

    updateItem({
      path: {
        id: item.id,
      },
      body: {
        is_active: newStatus === 'Active',
      },
    })
  }

  const statusBadgeClass = isActive
    ? callTypes.get('active')
    : callTypes.get('inactive')

  return (
    <Can
      permissions={['item:update']}
      fallback={
        <Badge variant='outline' className={cn('gap-1.5', statusBadgeClass)}>
          <CircleDot className='h-3 w-3' />
          {statusValue}
        </Badge>
      }
    >
      <Select value={statusValue} onValueChange={handleStatusChange}>
        <SelectTrigger className='h-9 w-[140px] gap-2'>
          <div className='flex items-center gap-2 overflow-hidden text-xs'>
            <CircleDot
              className={cn(
                'h-3 w-3 shrink-0',
                isActive ? 'text-emerald-600' : 'text-slate-600'
              )}
            />
            <span className='truncate'>{statusValue}</span>
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='Active' disabled={isActive}>
            <div className='flex items-center gap-2'>
              <CircleDot className='h-3 w-3 text-emerald-600' />
              <span>Active</span>
            </div>
          </SelectItem>
          <SelectItem value='Inactive' disabled={!isActive}>
            <div className='flex items-center gap-2'>
              <CircleDot className='h-3 w-3 text-slate-600' />
              <span>Inactive</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    </Can>
  )
}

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
    cell: ({ row }) => <StatusCell item={row.original} />,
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
      <LongText className='ml-2 w-fit ps-2 text-nowrap font-mono text-sm'>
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
      const typeColors: Record<string, string> = {
        RAW_MATERIAL:
          'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30 dark:border-blue-500/50',
        COMPONENT:
          'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30 dark:border-purple-500/50',
        FINISHED_PRODUCT:
          'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30 dark:border-green-500/50',
      }
      return (
        <Badge
          variant='outline'
          className={cn('gap-1.5', typeColors[itemType] || '')}
        >
          {typeLabels[itemType] || itemType}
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
