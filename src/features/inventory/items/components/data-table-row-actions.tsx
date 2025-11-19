import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsItem } from '@varaha-erp/typescript-sdk'
import {
  Trash2,
  Copy,
  Package,
} from 'lucide-react'
import { toast } from 'sonner'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { Can } from '@/components/auth/can'

type DataTableRowActionsProps = {
  row: Row<ModelsItem>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { openDialog } = useDialog()
  const item = row.original
  const { useDeleteItem, useUpdateItem } = useApi()

  const { mutateAsync: deleteItem } = useDeleteItem()
  const { mutateAsync: updateItem } = useUpdateItem()

  const handleCopyItemId = () => {
    if (item.id) {
      navigator.clipboard.writeText(item.id)
      toast.success('Item ID copied to clipboard')
    }
  }

  const handleCopySku = () => {
    if (item.sku) {
      navigator.clipboard.writeText(item.sku)
      toast.success('SKU copied to clipboard')
    }
  }

  const handleDeleteItem = () => {
    if (!item.id) return

    deleteItem({
      path: {
        id: item.id,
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
            openDialog('itemsEdit', { item, mode: 'edit' })
          }
        >
          <Package className='h-4 w-4' />
          <span className='sr-only'>Edit item</span>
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
                openDialog('itemsEdit', { item, mode: 'edit' })
              }
            >
              <Package className='mr-2 h-4 w-4' />
              Edit item
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleCopyItemId}>
              <Copy className='mr-2 h-4 w-4' />
              Copy item ID
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleCopySku}>
              <Copy className='mr-2 h-4 w-4' />
              Copy SKU
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleDeleteItem}
              className='text-red-600 focus:text-red-600'
            >
              <Trash2 className='mr-2 h-4 w-4' />
              Delete item
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Can>
  )
}
