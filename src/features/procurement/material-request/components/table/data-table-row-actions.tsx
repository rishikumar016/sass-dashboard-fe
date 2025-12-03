import { getRouteApi, Link } from '@tanstack/react-router'
import { Row } from '@tanstack/react-table'
import { ModelsMaterialRequest } from 'client'
import { MoreHorizontal, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Can } from '@/components/auth/can'

interface DataTableRowActionsProps {
  row: Row<ModelsMaterialRequest>
}

const route = getRouteApi('/_authenticated/procurement/material-request/')

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const request = row.original

  const search = route.useSearch()

  const editMaterialRequestUrl = `/procurement/material-request/${request.id}?tab=${search.tab}`

  // there will no actions for pending requests because the request is pending for approval
  if (search.tab === 'pending-requests') {
    return null
  }

  return (
    <Can permissions={['material_request:update', 'material_request:delete']}>
      <div className='flex justify-end gap-2'>
        {request.status === 'DRAFT' && (
          <Link to={editMaterialRequestUrl}>
            <Button variant='ghost' size='icon' className='h-8 w-8'>
              <Edit className='h-4 w-4' />
              <span className='sr-only'>Edit material request</span>
            </Button>
          </Link>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant='ghost'
              className='data-[state=open]:bg-muted flex h-8 w-8 p-0'
            >
              <MoreHorizontal className='h-4 w-4' />
              <span className='sr-only'>Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-40'>
            {request.status === 'DRAFT' && (
              <Can permission='material_request:update'>
                <DropdownMenuItem asChild>
                  <Link to={editMaterialRequestUrl}>
                    <Edit className='mr-2 h-4 w-4' />
                    Edit
                  </Link>
                </DropdownMenuItem>
              </Can>
            )}
            <DropdownMenuSeparator />

            {/* {!['FULFILLED', 'CANCELLED'].includes(request.status) && (
              <Can permission='material_request:cancel'>
                <DropdownMenuItem className='text-orange-600'>
                  <XCircle className='mr-2 h-4 w-4' />
                  Cancel
                </DropdownMenuItem>
              </Can>
            )} */}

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
      </div>
    </Can>
  )
}
