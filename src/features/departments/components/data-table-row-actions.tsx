import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsDepartment } from '@varaha-erp/typescript-sdk'
import {
  Trash2,
  UserPen,
  Copy,
  CircleDot,
  Building2,
} from 'lucide-react'
import { toast } from 'sonner'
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

const StatusOptions = [
  { value: 'Active', label: 'Active', color: 'text-green-600' },
  { value: 'Inactive', label: 'Inactive', color: 'text-gray-600' },
]

type DataTableRowActionsProps = {
  row: Row<ModelsDepartment>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { openDialog } = useDialog()
  const department = row.original
  const { useDeleteDepartment, useUpdateDepartment } =
    useApi()

  const { mutateAsync: deleteDepartment } = useDeleteDepartment()
  const { mutateAsync: updateDepartment } = useUpdateDepartment()

  const handleCopyUserId = () => {
    if (department.id) {
      navigator.clipboard.writeText(department.id)
      toast.success('Department ID copied to clipboard')
    }
  }

  const handleStatusChange = (statusValue: string) => {
    if (!department.id) return

    const statusAction =
      statusValue === 'Active' ? true : false

    toast.promise(
      updateDepartment({
        path: {
          id: department.id,
        },
        body: {
          is_active: statusAction,
        },
      }),
      {
        loading: `Changing status to ${statusValue}...`,
        success: `Successfully changed status to ${statusValue} for ${department.name}`,
        error: 'Failed to change department status',
      }
    )
  }

  const handleDeleteDepartment = () => {
    if (!department.id) return

    toast.promise(
      deleteDepartment({
        path: {
          id: department.id,
        },
      }), {
        loading: 'Deleting department...',
        success: `Successfully deleted department ${department.name}`,
        error: 'Failed to delete department',
      }
    )
  }

  return (
    <Can permissions={['department:update', 'department:delete', 'department:delete']}>
      <div className='flex items-center gap-2'>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={() => openDialog('departmentsEdit', { department, mode: 'edit' })}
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
              onClick={() => openDialog('departmentsEdit', { department, mode: 'edit' })}
            >
              <Building2 className='mr-2 h-4 w-4' />
              Edit department
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleCopyUserId}>
              <Copy className='mr-2 h-4 w-4' />
              Copy department ID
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
                    disabled={department.is_active ? status.value === 'Active' : status.value === 'Inactive'}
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
