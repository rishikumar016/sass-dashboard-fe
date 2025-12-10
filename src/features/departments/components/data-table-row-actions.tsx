import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { Building2, CircleDot, Copy, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'

import { cn } from '@/lib/utils'
import { useDialog } from '@/context/dialog-context'
import { useSheet } from '@/context/sheet-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Can } from '@/components/auth/can'

import { DepartmentNode } from '../utils/tree'

const StatusOptions = [
  { value: 'Active', label: 'Active', color: 'text-green-600' },
  { value: 'Inactive', label: 'Inactive', color: 'text-gray-600' },
]

type DataTableRowActionsProps = {
  row: Row<DepartmentNode>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { openDialog } = useDialog()
  const { openSheet } = useSheet()

  const department = row.original
  const { useDeleteDepartment, useUpdateDepartment, useUsers } = useApi()

  const { mutateAsync: deleteDepartment } = useDeleteDepartment()
  const { mutateAsync: updateDepartment } = useUpdateDepartment()
  const { data: usersData } = useUsers()

  const handleCopyUserId = () => {
    if (department.id) {
      navigator.clipboard.writeText(department.id)
      toast.success('Department ID copied to clipboard')
    }
  }

  const handleStatusChange = (statusValue: string) => {
    if (!department.id) return

    const statusAction = statusValue === 'Active' ? true : false

    updateDepartment({
      path: {
        id: department.id,
      },
      body: {
        is_active: statusAction,
      },
    })
  }

  const handleDeleteDepartment = () => {
    if (!department.id) return

    deleteDepartment({
      path: {
        id: department.id,
      },
    })
  }

  return (
    <Can
      permissions={[
        'department:update',
        'department:delete',
        'department:delete',
      ]}
    >
      <div className='flex items-center gap-2'>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={() =>
            openDialog('departmentsEdit', { department, mode: 'edit' })
          }
        >
          <Building2 className='h-4 w-4' />
          <span className='sr-only'>Edit department</span>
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
              onClick={() =>
                openDialog('departmentsEdit', { department, mode: 'edit' })
              }
            >
              <Building2 className='mr-2 h-4 w-4' />
              Edit department
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleCopyUserId}>
              <Copy className='mr-2 h-4 w-4' />
              Copy department ID
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                openSheet('userListSheet', {
                  usersData: usersData?.data,
                  departmentId: department.id,
                })
              }
              // if usersData matches the department id, then only show the dropdown menu item
              className={cn(
                !usersData?.data?.some(
                  (user) => user.department?.id === department.id
                ) && 'hidden'
              )}
            >
              <Users className='mr-2 h-4 w-4' />
              View People
            </DropdownMenuItem>

            <DropdownMenuSeparator />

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
                    disabled={
                      department.is_active
                        ? status.value === 'Active'
                        : status.value === 'Inactive'
                    }
                  >
                    <CircleDot className={`mr-2 h-4 w-4 ${status.color}`} />
                    {status.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSeparator />

            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleDeleteDepartment}
              className='text-red-600 focus:text-red-600'
            >
              <Trash2 className='mr-2 h-4 w-4' />
              Delete department
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Can>
  )
}
