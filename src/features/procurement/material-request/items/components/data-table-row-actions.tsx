import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { getRouteApi } from '@tanstack/react-router'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsMaterialRequestItem } from 'client'
import { Edit, Package, Trash2 } from 'lucide-react'

import { cn } from '@/lib/utils'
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
  row: Row<ModelsMaterialRequestItem>
}

const route = getRouteApi(
  '/_authenticated/procurement/material-request/$id/items/'
)

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const item = row.original

  const { useDeleteItem } = useApi()
  const { openDialog } = useDialog()
  const { mutateAsync: deleteItem } = useDeleteItem()

  const { id } = route.useParams()

  const { useMaterialRequestItemsById } = useApi()
  const { data: materialRequestItemsData } = useMaterialRequestItemsById(
    id ?? ''
  )

  const handleIssueQuantity = () => {
    openDialog('issueQuantity', {
      item: item,
      maxQuantity: item.quantity_approved,
    })
  }

  const handleDeleteItem = () => {
    if (!item.id) return

    deleteItem({
      path: {
        id: item.item_id,
      },
    })
  }

  const handleEditItem = () => {
    openDialog('materialRequestItemsEdit', {
      item,
      mode: 'edit',
      materialRequestId: id ?? '',
    })
  }

  return (
    <Can permissions={['material_request:update', 'material_request:delete']}>
      <div className='flex items-center gap-2'>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={handleEditItem}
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

            <DropdownMenuItem
              onClick={handleIssueQuantity}
              // @ts-expect-error - TODO: fix this
              disabled={materialRequestItemsData?.data?.status !== 'APPROVED'}
            >
              <Package className='mr-2 h-4 w-4' />
              Issue quantity
            </DropdownMenuItem>

            <DropdownMenuSeparator
              className={cn(
                // @ts-expect-error - TODO: fix this
                materialRequestItemsData?.data?.status !== 'DRAFT' && 'hidden'
              )}
            />

            <div
              className={cn(
                // @ts-expect-error - TODO: fix this
                materialRequestItemsData?.data?.status !== 'DRAFT' && 'hidden'
              )}
            >
              <DropdownMenuItem
                onClick={handleEditItem}
                // @ts-expect-error - TODO: fix this
                disabled={materialRequestItemsData?.data?.status !== 'DRAFT'}
              >
                <Edit className='mr-2 h-4 w-4' />
                Edit item
              </DropdownMenuItem>

              <DropdownMenuSeparator
                className={cn(
                  // @ts-expect-error - TODO: fix this
                  materialRequestItemsData?.data?.status !== 'DRAFT' && 'hidden'
                )}
              />
              <DropdownMenuItem
                onClick={handleDeleteItem}
                className='text-red-600 focus:text-red-600'
                // @ts-expect-error - TODO: fix this
                disabled={materialRequestItemsData?.data?.status !== 'DRAFT'}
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
