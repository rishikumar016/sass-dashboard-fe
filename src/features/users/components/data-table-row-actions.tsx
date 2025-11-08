import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { ModelsUser, ModelsRole } from '@varaha-erp/typescript-sdk'
import { Trash2, UserPen, Copy, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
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
import { PredefinedRoles } from '../data/data'
import { useUsers } from './users-provider'

type DataTableRowActionsProps = {
  row: Row<ModelsUser>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { setOpen, setCurrentRow } = useUsers()
  const user = row.original

  const handleAction = (action: string) => {
    setCurrentRow(user as any)
    setOpen(action as any)
  }

  const handleCopyUserId = () => {
    if (user.id) {
      navigator.clipboard.writeText(user.id)
      toast.success('User ID copied to clipboard')
    }
  }

  const handleRoleChange = (roleValue: string) => {
    const roleName = PredefinedRoles.find((r) => r.value === roleValue)?.label
    console.log('Changing role for user:', {
      userId: user.id,
      userName: user.full_name,
      currentRole: (user.role as ModelsRole)?.name,
      newRole: roleValue,
    })
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 2000)),
      {
        loading: 'Changing user role...',
        success: `Successfully changed role to ${roleName} for ${user.full_name}`,
        error: 'Failed to change user role',
      }
    )
  }

  return (
    <div className='flex items-center gap-2'>
      <Button
        variant='ghost'
        size='icon'
        className='h-8 w-8'
        onClick={() => handleAction('edit')}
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
          <DropdownMenuItem onClick={() => handleAction('edit')}>
            <UserPen className='mr-2 h-4 w-4' />
            Edit user
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopyUserId}>
            <Copy className='mr-2 h-4 w-4' />
            Copy user ID
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuLabel>Change Role</DropdownMenuLabel>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <ShieldCheck className='mr-2 h-4 w-4' />
              <span>Change Role</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className='w-[200px]'>
              {PredefinedRoles.map((role) => {
                const Icon = role.icon
                return (
                  <DropdownMenuItem
                    key={role.value}
                    onClick={() => handleRoleChange(role.value)}
                  >
                    <Icon className='mr-2 h-4 w-4' />
                    {role.label}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => handleAction('delete')}
            className='text-red-600 focus:text-red-600'
          >
            <Trash2 className='mr-2 h-4 w-4' />
            Delete user
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
