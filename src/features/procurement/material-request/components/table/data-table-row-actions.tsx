import { MoreHorizontal, Eye, Edit, Copy, FileText, XCircle, Trash2 } from 'lucide-react'
import { Row } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Can } from '@/components/auth/can'

interface DataTableRowActionsProps<TData> {
  row: Row<TData>
}

export function DataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const request = row.original as any

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          className='flex h-8 w-8 p-0 data-[state=open]:bg-muted'
        >
          <MoreHorizontal className='h-4 w-4' />
          <span className='sr-only'>Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-40'>
        <DropdownMenuItem>
          <Eye className='mr-2 h-4 w-4' />
          View Details
        </DropdownMenuItem>
        
        {request.status === 'DRAFT' && (
          <Can permission='material_request:update'>
            <DropdownMenuItem>
              <Edit className='mr-2 h-4 w-4' />
              Edit
            </DropdownMenuItem>
          </Can>
        )}
        
        <DropdownMenuItem>
          <Copy className='mr-2 h-4 w-4' />
          Duplicate
        </DropdownMenuItem>
        
        <DropdownMenuItem>
          <FileText className='mr-2 h-4 w-4' />
          Export PDF
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {!['FULFILLED', 'CANCELLED'].includes(request.status) && (
          <Can permission='material_request:cancel'>
            <DropdownMenuItem className='text-orange-600'>
              <XCircle className='mr-2 h-4 w-4' />
              Cancel
            </DropdownMenuItem>
          </Can>
        )}
        
        {request.status === 'DRAFT' && (
          <Can permission='material_request:delete'>
            <DropdownMenuItem className='text-destructive'>
              <Trash2 className='mr-2 h-4 w-4' />
              Delete
            </DropdownMenuItem>
          </Can>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
