import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsUser, ModelsRole } from '@varaha-erp/typescript-sdk'
import {
  Trash2,
  UserPen,
  Copy,
  ShieldCheck,
  CircleDot,
  KeyRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { useRoles } from '@/api/others/roles-query'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { Can } from '@/components/auth/can'
import { PredefinedRoles } from '../data/data'

const StatusOptions = [
  { value: 'Active', label: 'Active', color: 'text-green-600' },
  { value: 'Inactive', label: 'Inactive', color: 'text-gray-600' },
]

type DataTableRowActionsProps = {
  row: Row<ModelsUser>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { openDialog } = useDialog()
  const user = row.original
  const { useDeleteUser, useReactivateUser, useResetPassword, useUpdateUser } =
    useApi()

  const { mutateAsync: deactivateUser } = useDeleteUser()
  const { mutateAsync: reactivateUser } = useReactivateUser()
  const { mutateAsync: resetPassword } = useResetPassword()
  const { mutateAsync: updateUser } = useUpdateUser()
  const { data: rolesData } = useRoles()

  const handleCopyUserId = () => {
    if (user.id) {
      navigator.clipboard.writeText(user.id)
      toast.success('User ID copied to clipboard')
    }
  }

  const handleRoleChange = (roleId: string) => {
    if (!user.id) return

    // Find the role name for the toast message
    const selectedRole = rolesData?.data.find((r) => r.id === roleId)
    const predefinedRole = PredefinedRoles.find(
      (pr) => pr.value === selectedRole?.name
    )
    const roleName = predefinedRole?.label || selectedRole?.name || 'Unknown'

    toast.promise(
      updateUser({
        path: {
          id: user.id,
        },
        body: {
          role_id: roleId,
        },
      }),
      {
        loading: 'Changing user role...',
        success: `Successfully changed role to ${roleName} for ${user.full_name}`,
        error: 'Failed to change user role',
      }
    )
  }

  const handleStatusChange = (statusValue: string) => {
    if (!user.id) return

    const statusAction =
      statusValue === 'Active' ? reactivateUser : deactivateUser

    toast.promise(
      statusAction({
        path: {
          id: user.id,
        },
      }),
      {
        loading: `Changing status to ${statusValue}...`,
        success: `Successfully changed status to ${statusValue} for ${user.full_name}`,
        error: 'Failed to change user status',
      }
    )
  }

  const handleResetPassword = () => {
    if (!user.id) return

    // Generate a temporary password
    const tempPassword = `Temp@${Math.random().toString(36).slice(2, 10)}${Date.now().toString().slice(-4)}`

    toast.promise(
      resetPassword({
        path: {
          id: user.id,
        },
        body: {
          new_password: tempPassword,
        },
      }),
      {
        loading: 'Resetting password...',
        success: () => {
          // Copy the temporary password to clipboard
          navigator.clipboard.writeText(tempPassword)
          return `Password reset successful! Temporary password copied to clipboard. Share it with ${user.full_name}.`
        },
        error: 'Failed to reset password',
      }
    )
  }

  return (
    <Can permissions={['user:update', 'user:delete', 'user:delete']}>
      <div className='flex items-center gap-2'>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={() => openDialog('usersEdit', { user, mode: 'edit' })}
        >
          <UserPen className='h-4 w-4' />
          <span className='sr-only'>Edit user</span>
        </Button>

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              variant='ghost'
              className='data-[state=open]:bg-muted flex h-8 w-8 p-0'
            >
              <DotsHorizontalIcon className='h-4 w-4' />
              <span className='sr-only'>Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-[200px]'>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => openDialog('usersEdit', { user, mode: 'edit' })}
            >
              <UserPen className='mr-2 h-4 w-4' />
              Edit user
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleCopyUserId}>
              <Copy className='mr-2 h-4 w-4' />
              Copy user ID
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <ShieldCheck className='mr-2 h-4 w-4' />
                <span>Change Role</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className='w-[200px]'>
                {rolesData?.data.map((role) => {
                  // Find matching predefined role for icon and label
                  const predefinedRole = PredefinedRoles.find(
                    (pr) => pr.value === role.name
                  )
                  const Icon = predefinedRole?.icon
                  const isCurrentRole =
                    (user.role as ModelsRole)?.id === role.id

                  return (
                    <DropdownMenuItem
                      key={role.id}
                      onClick={() => handleRoleChange(role.id || '')}
                      disabled={isCurrentRole}
                    >
                      {Icon && <Icon className='mr-2 h-4 w-4' />}
                      {predefinedRole?.label || role.name}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <CircleDot className='mr-2 h-4 w-4' />
                <span>Change Status</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className='w-[160px]'>
                {StatusOptions.map((status) => (
                  <DropdownMenuItem
                    key={status.value}
                    onClick={() => handleStatusChange(status.value)}
                    disabled={user.status === status.value}
                  >
                    <CircleDot className={`mr-2 h-4 w-4 ${status.color}`} />
                    {status.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={handleResetPassword}>
              <KeyRound className='mr-2 h-4 w-4' />
              Reset Password
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => openDialog('usersDelete', { user })}
              className='text-red-600 focus:text-red-600'
            >
              <Trash2 className='mr-2 h-4 w-4' />
              Delete user
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Can>
  )
}
