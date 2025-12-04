import { getRouteApi, Link } from '@tanstack/react-router'
import { Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsMaterialRequest } from 'client'
import {
  MoreHorizontal,
  Edit,
  Trash2,
  Send,
  Check,
  XCircle,
  X,
  Eye,
} from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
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
  const { openDialog } = useDialog()
  const search = route.useSearch()

  const { useDeleteMaterialRequest, useSubmitMaterialRequestForApproval } =
    useApi()

  const editMaterialRequestUrl = `/procurement/material-request/${request.id}?tab=${search.tab}`

  const { mutateAsync: deleteMaterialRequest } = useDeleteMaterialRequest()

  const { mutateAsync: submitMaterialRequestForApproval } =
    useSubmitMaterialRequestForApproval()

  const handleDeleteMaterialRequest = async () => {
    await deleteMaterialRequest({
      path: {
        id: request.id ?? '',
      },
    })
  }

  const handleSubmitMaterialRequestForApproval = async () => {
    await submitMaterialRequestForApproval({
      path: {
        id: request.id ?? '',
      },
    })
  }

  const handleResolveMaterialStatus = (
    status: 'APPROVED' | 'REJECTED' | 'CANCELLED'
  ) => {
    openDialog('resolveMaterialStatus', { data: request, status })
  }

  // there will no actions for rejected, cancelled, and approved requests
  // if (
  //   request.status === 'REJECTED' ||
  //   request.status === 'CANCELLED' ||
  //   request.status === 'APPROVED'
  // ) {
  //   return null
  // }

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

            <Can permission='material_request:read'>
              <DropdownMenuItem asChild>
                <Link
                  to='/procurement/material-request/$id/items'
                  params={{ id: request.id ?? '' }}
                  search={(prev) => ({ ...prev })}
                >
                  <Eye className='mr-2 h-4 w-4' />
                  View Items
                </Link>
              </DropdownMenuItem>
            </Can>
            <DropdownMenuSeparator
              className={request.status === 'PENDING' ? 'hidden' : ''}
            />

            {request.status === 'DRAFT' && (
              <Can permission='material_request:submit'>
                <DropdownMenuItem
                  onClick={handleSubmitMaterialRequestForApproval}
                >
                  <Send className='mr-2 h-4 w-4' />
                  Submit
                </DropdownMenuItem>
              </Can>
            )}

            {request.status === 'PENDING' && (
              <>
                <Can permission='material_request:approve'>
                  <DropdownMenuItem
                    onClick={() => handleResolveMaterialStatus('APPROVED')}
                    className='text-green-600'
                  >
                    <Check className='mr-2 h-4 w-4' />
                    Approve
                  </DropdownMenuItem>
                </Can>
                <Can permission='material_request:reject'>
                  <DropdownMenuItem
                    className='text-red-500'
                    onClick={() => handleResolveMaterialStatus('REJECTED')}
                  >
                    <X className='mr-2 h-4 w-4' />
                    Reject
                  </DropdownMenuItem>
                </Can>
                <Can permission='material_request:cancel'>
                  <DropdownMenuItem
                    className='text-orange-600'
                    onClick={() => handleResolveMaterialStatus('CANCELLED')}
                  >
                    <XCircle className='mr-2 h-4 w-4' />
                    Cancel
                  </DropdownMenuItem>
                </Can>
              </>
            )}

            <DropdownMenuSeparator
              className={request.status === 'PENDING' ? 'hidden' : ''}
            />

            {request.status === 'DRAFT' && (
              <Can permission='material_request:delete'>
                <DropdownMenuItem
                  className='text-red-500'
                  onClick={handleDeleteMaterialRequest}
                >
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
