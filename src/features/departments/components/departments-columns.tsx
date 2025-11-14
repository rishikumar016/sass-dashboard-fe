import { format, isSameMonth, isSameYear } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  // SelectValue,
} from '@/components/ui/select'
import { Can } from '@/components/auth/can'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'
import { callTypes } from '../data/data'
import { DepartmentNode } from '../utils/tree'
import { DataTableRowActions } from './data-table-row-actions'

function CreatedByCell({ userID }: { userID: string }) {
  const { useUsers } = useApi()
  const { data: users } = useUsers()
  const user = users?.data?.find((user) => user.id === userID)
  return (
    <LongText className='ml-2 w-fit ps-2 text-nowrap'>
      {user?.full_name ?? '-'}
    </LongText>
  )
}

function StatusCell({ department }: { department: DepartmentNode }) {
  const { useUpdateDepartment } = useApi()
  const { mutateAsync: updateDepartment } = useUpdateDepartment()

  const handleStatusChange = (value: string) => {
    if (department.id) {
      updateDepartment({
        path: {
          id: department.id,
        },
        body: {
          is_active: value === 'Active',
        },
      })
    }
  }
  return (
    <Can
      permissions={['department:create', 'department:update']}
      fallback={
        <Badge
          variant='outline'
          className={cn(
            'gap-1.5',
            department.is_active
              ? callTypes.get('active')
              : callTypes.get('inactive')
          )}
        >
          {department.is_active ? 'Active' : 'Inactive'}
        </Badge>
      }
    >
      <Select
        value={department.is_active ? 'Active' : 'Inactive'}
        onValueChange={handleStatusChange}
      >
        <SelectTrigger className='h-9 w-[130px] gap-2'>
          <div className='flex items-center gap-2 overflow-hidden text-xs'>
            <span className='truncate'>
              {department.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='Active'>Active</SelectItem>
          <SelectItem value='Inactive'>Inactive</SelectItem>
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

export const departmentsColumns: ColumnDef<DepartmentNode>[] = [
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
    accessorKey: 'code',
    id: 'code',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Code' />
    ),
    cell: ({ row }) => {
      const { code } = row.original
      return <LongText className='ml-2 max-w-36'>{code}</LongText>
    },
    // enableSorting: false,
  },
  {
    accessorKey: 'name',
    id: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Name' />
    ),
    cell: ({ row }) => {
      const { name } = row.original
      const canExpand = row.getCanExpand()
      const isExpanded = row.getIsExpanded()
      return (
        <div className='flex items-center gap-2'>
          <span
            className='shrink-0'
            style={{ width: `${row.depth * 1.25}rem` }}
          />
          {canExpand ? (
            <Button
              variant='ghost'
              size='icon'
              onClick={row.getToggleExpandedHandler()}
              className='hover:bg-muted flex h-6 w-6 items-center justify-center rounded p-0'
              aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${name}`}
            >
              <ChevronRight
                className={cn(
                  'h-4 w-4 transition-transform',
                  isExpanded && 'rotate-90'
                )}
              />
            </Button>
          ) : (
            <span className='h-6 w-6 shrink-0' />
          )}
          <LongText className='max-w-36'>{name}</LongText>
        </div>
      )
    },
    meta: { className: 'w-36' },
  },
  {
    accessorKey: 'description',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Description' />
    ),
    cell: ({ row }) => (
      <LongText className='ml-2 w-fit ps-2 text-nowrap'>
        {row.getValue('description')}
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
    cell: ({ row }) => <StatusCell department={row.original} />,

    filterFn: (row, _id, value) => {
      const filters = value as string[] | undefined
      if (!filters || filters.length === 0) {
        return true
      }
      const rowValue = row.getValue('is_active') as string
      return filters.includes(rowValue)
    },
  },

  {
    accessorKey: 'created_by',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Created By' />
    ),
    cell: ({ row }) => {
      const userID = row.getValue('created_by') as string
      return (
        <LongText className='w-fit ps-2 text-nowrap'>
          {userID ? <CreatedByCell userID={userID} /> : '-'}
        </LongText>
      )
    },
    enableSorting: false,
  },

  // {
  //   accessorKey: 'employee_id',
  //   id: 'employee_id',
  //   meta: { title: 'Employee ID' },
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title='Employee ID' />
  //   ),
  //   cell: ({ row }) => (
  //     <div className='w-fit ps-2 text-nowrap'>
  //       {row.getValue('employee_id') || '-'}
  //     </div>
  //   ),
  // },
  // // {
  // //   accessorKey: 'department',
  // //   id: 'Department',
  // //   header: ({ column }) => (
  // //     <DataTableColumnHeader column={column} title='Department' />
  // //   ),
  // //   cell: ({ row }) => (
  // //     <div className='w-fit ps-2 text-nowrap'>
  // //       {row.getValue('department') || '-'}
  // //     </div>
  // //   ),
  // // },

  // {
  //   accessorKey: 'status',
  //   accessorFn: (row) => row.status?.toLowerCase(),
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title='Status' />
  //   ),
  //   cell: ({ row }) => {
  //     const status = row.original.status
  //     // @ts-ignore
  //     const badgeColor = callTypes.get(status?.toLowerCase() as string)

  //     return (
  //       <div className='flex space-x-2'>
  //         <Badge variant='outline' className={cn('capitalize', badgeColor)}>
  //           {status}
  //         </Badge>
  //       </div>
  //     )
  //   },
  //   filterFn: (row, id, value) => {
  //     const rowValue = String(row.getValue(id)).toLowerCase()
  //     return value.some(
  //       (filterValue: string) => filterValue.toLowerCase() === rowValue
  //     )
  //   },
  //   enableHiding: false,
  //   enableSorting: false,
  // },
  // {
  //   accessorKey: 'role',
  //   accessorFn: (row) => (row.role as ModelsRole)?.name,
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title='Role' />
  //   ),
  //   cell: ({ row }) => <RoleCell user={row.original} />,
  //   filterFn: (row, id, value) => {
  //     const roleName = row.getValue(id) as string | undefined
  //     if (!roleName) {
  //       return false
  //     }
  //     return value.includes(roleName)
  //   },
  //   enableSorting: false,
  //   enableHiding: false,
  // },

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
