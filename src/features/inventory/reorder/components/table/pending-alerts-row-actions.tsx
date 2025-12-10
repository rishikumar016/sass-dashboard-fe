import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { ModelsReorderAlert } from 'client'
import { CheckCircle2 } from 'lucide-react'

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

type PendingAlertsRowActionsProps = {
  row: Row<ModelsReorderAlert>
}

export function PendingAlertsRowActions({ row }: PendingAlertsRowActionsProps) {
  const { openDialog } = useDialog()
  return (
    <div className='flex items-center justify-end'>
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
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => openDialog('resolveAlert', { data: row.original })}
          >
            <CheckCircle2 className='mr-2 h-4 w-4' />
            Resolve Alert
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
