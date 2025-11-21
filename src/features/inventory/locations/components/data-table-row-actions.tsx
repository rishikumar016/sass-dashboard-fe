import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsLocation } from '@varaha-erp/typescript-sdk'
import { Trash2, Copy, CircleDot, Edit } from 'lucide-react'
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
  row: Row<ModelsLocation>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { openDialog } = useDialog()
  const location = row.original
  const { useDeleteLocation, useUpdateLocation } = useApi()

  const { mutateAsync: deleteLocation } = useDeleteLocation()
  const { mutateAsync: updateLocation } = useUpdateLocation()

  const handleCopyLocationId = () => {
    if (location.id) {
      navigator.clipboard.writeText(location.id)
      toast.success('Location ID copied to clipboard')
    }
  }

  const handleStatusChange = (statusValue: string) => {
    if (!location.id) return

    const statusAction = statusValue === 'Active' ? true : false

    updateLocation({
      path: {
        id: location.id,
      },
      body: {
        is_active: statusAction,
      },
    })
  }

  const handleDeleteLocation = () => {
    if (!location.id) return

    deleteLocation({
      path: {
        id: location.id,
      },
    })
  }

  return (
    <Can permissions={['item:update', 'item:delete']}>
      <div className='flex items-center gap-2'>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={() =>
            openDialog('locationsEdit', { location, mode: 'edit' })
          }
        >
          <Edit className='h-4 w-4' />
          <span className='sr-only'>Edit location</span>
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
                openDialog('locationsEdit', { location, mode: 'edit' })
              }
            >
              <Edit className='mr-2 h-4 w-4' />
              Edit location
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleCopyLocationId}>
              <Copy className='mr-2 h-4 w-4' />
              Copy location ID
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
                      location.is_active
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
              onClick={handleDeleteLocation}
              className='text-red-600 focus:text-red-600'
            >
              <Trash2 className='mr-2 h-4 w-4' />
              Delete location
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Can>
  )
}
