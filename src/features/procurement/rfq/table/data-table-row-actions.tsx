import { z } from 'zod'
import { getRouteApi, Link } from '@tanstack/react-router'
import { Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsMaterialRequest } from 'client'
import { zPostProcurementRfqsData } from 'client/zod.gen'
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

type ModelsRfq = z.infer<typeof zPostProcurementRfqsData>['body'] & {
  id: string
}

interface DataTableRowActionsProps {
  row: Row<ModelsRfq>
}

const route = getRouteApi('/_authenticated/procurement/rfqs/')

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const request = row.original
  const { openDialog } = useDialog()
  const search = route.useSearch()

  const { useDeleteMaterialRequest, useSubmitMaterialRequestForApproval } =
    useApi()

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

  return (
    <Can permissions={['material_request:update', 'material_request:delete']}>
      <div className='flex justify-end gap-2'>
        <Link
          to='/procurement/rfqs/$id'
          params={{ id: request.id ?? '' }}
          search={(prev) => ({ ...prev })}
        >
          <Button variant='ghost' size='icon' className='h-8 w-8'>
            <Edit className='h-4 w-4' />
            <span className='sr-only'>Edit RFQ</span>
          </Button>
        </Link>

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
            <Can permission='rfq:update'>
              <DropdownMenuItem asChild>
                <Link
                  to='/procurement/rfqs/$id'
                  params={{ id: request.id ?? '' }}
                  search={(prev) => ({ ...prev })}
                >
                  <Edit className='mr-2 h-4 w-4' />
                  Edit
                </Link>
              </DropdownMenuItem>
            </Can>

            <Can permission='rfq:read'>
              <DropdownMenuItem asChild>
                <Link
                  to='/procurement/rfqs/$id/items'
                  params={{ id: request.id ?? '' }}
                  search={(prev) => ({ ...prev })}
                >
                  <Eye className='mr-2 h-4 w-4' />
                  View Items
                </Link>
              </DropdownMenuItem>
            </Can>

            <Can permission='rfq:approve'>
              <DropdownMenuItem className='text-green-600'>
                <Check className='mr-2 h-4 w-4' />
                Approve
              </DropdownMenuItem>
            </Can>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Can>
  )
}
