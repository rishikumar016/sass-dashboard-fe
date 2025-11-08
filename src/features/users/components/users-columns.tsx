import { format, isSameMonth, isSameYear } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { ModelsUser } from '@varaha-erp/typescript-sdk'
import { ModelsRole } from '@varaha-erp/typescript-sdk'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  // SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { useApi } from '@/api'
import { useRoles } from '@/api/others/roles-query'
import { callTypes } from '../data/data'
import { PredefinedRoles } from '../data/data'
import { DataTableRowActions } from './data-table-row-actions'

// Component for Role cell with dropdown
function RoleCell({ user }: { user: ModelsUser }) {
  const ENABLE_ROLE_DROPDOWN = true
  const { useUpdateUser } = useApi()
  const { mutateAsync: updateUser } = useUpdateUser()
  const { data: rolesData } = useRoles()

  const role = user.role as ModelsRole
  const roleName = role?.name
  
  if (!roleName) {
    return null
  }

  const userType = PredefinedRoles.find(({ value }) => value === roleName)
  if (!userType) {
    return null
  }

  const handleRoleChange = async (newRoleName: string) => {
    if (!user.id) return

    // Find the role ID from the API roles data
    const selectedRole = rolesData?.data.find((r) => r.name === newRoleName)
    if (!selectedRole?.id) return

    const predefinedRole = PredefinedRoles.find((pr) => pr.value === newRoleName)
    const displayName = predefinedRole?.label || newRoleName

    await toast.promise(
      updateUser({
        path: {
          id: user.id,
        },
        body: {
          role_id: selectedRole.id,
        },
      }),
      {
        loading: 'Changing user role...',
        success: `Successfully changed role to ${displayName} for ${user.full_name}`,
        error: 'Failed to change user role',
      }
    )
  }

  // Badge only view (original)
  if (!ENABLE_ROLE_DROPDOWN) {
    return (
      <Badge
        variant='outline'
        className={cn('gap-1.5', userType.badgeClass)}
      >
        {userType.icon && <userType.icon size={14} />}
        {userType.label}
      </Badge>
    )
  }

  // Dropdown view (new)
  return (
    <Select value={roleName} onValueChange={handleRoleChange}>
      <SelectTrigger className='h-9 w-[180px] gap-2'>
        <div className='flex items-center gap-2'>
          {userType.icon && <userType.icon size={16} />}
          <span>{userType.label}</span>
        </div>
      </SelectTrigger>
      <SelectContent>
        {rolesData?.data.map((roleOption) => {
          const predefinedRole = PredefinedRoles.find(
            (pr) => pr.value === roleOption.name
          )
          const isCurrentRole = roleOption.name === roleName

          return (
            <SelectItem
              key={roleOption.id}
              value={roleOption.name || ''}
              disabled={isCurrentRole}
            >
              <div className='flex items-center gap-2'>
                {predefinedRole?.icon && <predefinedRole.icon size={16} />}
                <span>{predefinedRole?.label || roleOption.name}</span>
              </div>
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}

// type ModelsUser = {
//   created_at?: string;
//   created_by?: string;
//   deleted_at?: string;
//   department?: ModelsDepartment;
//   email?: string;
//   employee_id?: string;
//   full_name?: string;
//   id?: string;
//   last_login?: string;
//   role?: ModelsRole;
//   status?: string;
//   two_factor_enabled?: boolean;
//   updated_at?: string;
//   updated_by?: string;
// }

// import { DataTableRowActions } from './data-table-row-actions'

export const usersColumns: ColumnDef<ModelsUser>[] = [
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
    accessorKey: 'full_name',
    id: 'full_name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Full Name' />
    ),
    cell: ({ row }) => {
      const { full_name } = row.original
      return <LongText className='max-w-36'>{full_name}</LongText>
    },
    meta: { className: 'w-36' },
  },
  {
    accessorKey: 'email',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Email' />
    ),
    cell: ({ row }) => (
      <div className='w-fit ps-2 text-nowrap'>{row.getValue('email')}</div>
    ),
  },
  {
    accessorKey: 'employee_id',
    id: 'employee_id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Employee ID' />
    ),
    cell: ({ row }) => (
      <div className='w-fit ps-2 text-nowrap'>
        {row.getValue('employee_id') || '-'}
      </div>
    ),
  },
  // {
  //   accessorKey: 'department',
  //   id: 'Department',
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title='Department' />
  //   ),
  //   cell: ({ row }) => (
  //     <div className='w-fit ps-2 text-nowrap'>
  //       {row.getValue('department') || '-'}
  //     </div>
  //   ),
  // },

  {
    accessorKey: 'status',
    accessorFn: (row) => row.status?.toLowerCase(),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => {
      const status = row.original.status
      // @ts-ignore
      const badgeColor = callTypes.get(status?.toLowerCase() as string)

      return (
        <div className='flex space-x-2'>
          <Badge variant='outline' className={cn('capitalize', badgeColor)}>
            {status}
          </Badge>
        </div>
      )
    },
    filterFn: (row, id, value) => {
      const rowValue = String(row.getValue(id)).toLowerCase()
      return value.some(
        (filterValue: string) => filterValue.toLowerCase() === rowValue
      )
    },
    enableHiding: false,
    enableSorting: false,
  },
  {
    accessorKey: 'role',
    accessorFn: (row) => (row.role as ModelsRole)?.name,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Role' />
    ),
    cell: ({ row }) => <RoleCell user={row.original} />,
    filterFn: (row, id, value) => {
      const roleName = row.getValue(id) as string | undefined
      if (!roleName) {
        return false
      }
      return value.includes(roleName)
    },
    enableSorting: false,
    enableHiding: false,
  },

  {
    accessorKey: 'last_login',
    id: 'last_login',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Last Login' />
    ),
    cell: ({ row }) => {
      const lastLogin = row.getValue('last_login')
      if (!lastLogin) {
        return '-'
      }

      const parsedDate = new Date(lastLogin as string)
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
