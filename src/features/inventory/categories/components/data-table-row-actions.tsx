import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import {
  Trash2,
  Copy,
  CircleDot,
  FolderTree,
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
import { CategoryNode } from '../utils/tree'

const StatusOptions = [
  { value: 'Active', label: 'Active', color: 'text-green-600' },
  { value: 'Inactive', label: 'Inactive', color: 'text-gray-600' },
]

type DataTableRowActionsProps = {
  row: Row<CategoryNode>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { openDialog } = useDialog()
  const category = row.original
  const { useDeleteCategory, useUpdateCategory } = useApi()

  const { mutateAsync: deleteCategory } = useDeleteCategory()
  const { mutateAsync: updateCategory } = useUpdateCategory()

  const handleCopyCategoryId = () => {
    if (category.id) {
      navigator.clipboard.writeText(category.id)
      toast.success('Category ID copied to clipboard')
    }
  }

  const handleStatusChange = (statusValue: string) => {
    if (!category.id) return

    const statusAction = statusValue === 'Active' ? true : false

    updateCategory({
      path: {
        id: category.id,
      },
      body: {
        is_active: statusAction,
      },
    })
  }

  const handleDeleteCategory = () => {
    if (!category.id) return

    deleteCategory({
      path: {
        id: category.id,
      },
    })
  }

  return (
    <Can
      permissions={[
        'item:update',
        'item:delete',
      ]}
    >
      <div className='flex items-center gap-2'>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={() =>
            openDialog('categoriesEdit', { category, mode: 'edit' })
          }
        >
          <FolderTree className='h-4 w-4' />
          <span className='sr-only'>Edit category</span>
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
                openDialog('categoriesEdit', { category, mode: 'edit' })
              }
            >
              <FolderTree className='mr-2 h-4 w-4' />
              Edit category
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleCopyCategoryId}>
              <Copy className='mr-2 h-4 w-4' />
              Copy category ID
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
                      category.is_active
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
            <DropdownMenuItem
              onClick={handleDeleteCategory}
              className='text-red-600 focus:text-red-600'
            >
              <Trash2 className='mr-2 h-4 w-4' />
              Delete category
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Can>
  )
}
