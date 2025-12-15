import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { getRouteApi } from '@tanstack/react-router'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { Trash2 } from 'lucide-react'

import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Can } from '@/components/auth/can'

type DataTableRowActionsProps = {
  row: Row<any>
}

const route = getRouteApi('/_authenticated/procurement/quotations/$id/items/')

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const item = row.original

  const { useGetQuotationById } = useApi()

  const { id } = route.useParams()

  const { data: quotationData } = useGetQuotationById(id ?? '')

  // @ts-ignore
  const status = quotationData?.data?.status as string

  const { openDialog } = useDialog()

  const handleDeleteItem = () => {
    if (!item.id) return

    openDialog('deleteDialog', {
      title: 'Delete Quotation Item',
      description: `Are you sure you want to delete this quotation item: ${item.item_description}?`,
      onConfirm: async () => {
        // This would call a delete quotation item API when it's available
        console.log('Delete quotation item:', item.id)
      },
    })
  }

  return (
    <Can permissions={['quotation:delete']}>
      <div className='flex items-center gap-2'>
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
                onClick={handleDeleteItem}
                disabled={status !== 'DRAFT'}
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
