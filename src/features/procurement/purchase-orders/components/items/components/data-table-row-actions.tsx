import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { getRouteApi } from '@tanstack/react-router'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { Edit, Trash2 } from 'lucide-react'

import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Can } from '@/components/auth/can'

type DataTableRowActionsProps = {
  row: Row<any>
}

const route = getRouteApi('/_authenticated/procurement/rfqs/$id/items/')

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const item = row.original

  const { useGetRfqById, useDeleteItem } = useApi()

  const { id } = route.useParams()

  const { data: rfqData } = useGetRfqById(id ?? '')

  // @ts-ignore
  const status = rfqData?.data.status as string

  const { openDialog } = useDialog()
  const { mutateAsync: deleteItem } = useDeleteItem()

  const handleDeleteItem = () => {
    if (!item.id) return

    deleteItem({
      path: {
        id: item.item_id,
      },
    })
  }

  const handleEditItem = () => {
    openDialog('rfqItemsEdit', {
      item,
      mode: 'edit',
      rfqId: id ?? '',
    })
  }

  return (
    <Can permissions={['rfq:update', 'rfq:delete']}>
      <div className='flex items-center gap-2'>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={handleEditItem}
          disabled={status !== 'DRAFT'}
        >
          <Edit className='h-4 w-4' />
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

            <div>
              <DropdownMenuItem
                onClick={handleEditItem}
                disabled={status !== 'DRAFT'}
              >
                <Edit className='mr-2 h-4 w-4' />
                Edit item
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDeleteItem}
                className='text-red-600 focus:text-red-600'
              >
                <Trash2 className='mr-2 h-4 w-4' />
                Delete
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Can>
  )
}
