import { Link, useRouter } from '@tanstack/react-router'
import { Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsVendorQuotation } from 'client'
import {
  Box,
  CheckCircle,
  Edit,
  Eye,
  FileCheck,
  MoreHorizontal,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react'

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

interface DataTableRowActionsProps {
  row: Row<ModelsVendorQuotation>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const quotation = row.original
  const router = useRouter()
  const { openDialog } = useDialog()

  const { useDeleteQuotation, useSubmitQuotation } = useApi()

  const { mutateAsync: submitQuotation } = useSubmitQuotation()
  const { mutateAsync: deleteQuotation } = useDeleteQuotation()

  const STATUS = quotation.status as ModelsVendorQuotation['status']

  // Correct Quotation Flow:
  // DRAFT → SUBMIT → SUBMITTED → REVIEW → UNDER_REVIEW → ACCEPT/REJECT → ACCEPTED/REJECTED
  //
  // Status-based actions:
  // DRAFT: View, Edit, Submit, Delete
  // SUBMITTED: View, Review, Accept, Reject
  // UNDER_REVIEW: View, Accept, Reject, Request Clarification
  // ACCEPTED: View (read-only - awarding is done at RFQ level)
  // REJECTED: View (read-only)

  const handleSubmit = async () => {
    await submitQuotation({
      path: {
        id: quotation.id ?? '',
      },
    })
  }

  const handleReview = async () => {
    openDialog('reviewQuotations', {
      data: quotation,
    })
  }

  const handleAccept = async () => {
    openDialog('acceptQuotations', {
      data: quotation,
    })
  }

  const handleReject = async () => {
    openDialog('rejectQuotations', {
      data: quotation,
    })
  }

  const handleDelete = async () => {
    if (STATUS !== 'DRAFT') return
    await deleteQuotation({
      path: {
        id: quotation.id ?? '',
      },
    })
  }

  // Get available actions based on status
  const GET_AVAILABLE_ACTIONS = () => {
    const AVAILABLE_ACTIONS: Array<{
      label: string
      icon: React.ReactNode
      onClick: () => void
      permission?: string
      disabled?: boolean
      variant?: 'default' | 'destructive' | 'outline'
      className?: string
      separator?: boolean
    }> = []

    // View action - always available
    AVAILABLE_ACTIONS.push({
      label: 'View',
      icon: <Eye className='mr-2 h-4 w-4' />,
      onClick: () => {
        router.navigate({
          to: '/procurement/quotations/$id',
          params: { id: quotation.id ?? '' },
          search: (prev) => ({ ...prev }),
        })
      },
      permission: 'quotation:read',
    })

    // MANAGE ITEMS
    AVAILABLE_ACTIONS.push({
      label: 'Manage Items',
      icon: <Box className='mr-2 h-4 w-4' />,
      onClick: () => {
        router.navigate({
          to: '/procurement/quotations/$id/items',
          params: { id: quotation.id ?? '' },
        })
      },
      permission: 'quotation:read',
    })

    // Status-specific actions
    switch (STATUS) {
      case 'DRAFT':
        // DRAFT: View, Edit, Submit, Delete
        AVAILABLE_ACTIONS.push({
          label: 'Edit',
          icon: <Edit className='mr-2 h-4 w-4' />,
          onClick: () => {
            router.navigate({
              to: '/procurement/quotations/$id',
              params: { id: quotation.id ?? '' },
            })
          },
          permission: 'quotation:update',
        })

        AVAILABLE_ACTIONS.push({
          label: 'Submit',
          icon: <Send className='mr-2 h-4 w-4' />,
          onClick: handleSubmit,
          permission: 'quotation:submit',
          className: 'text-green-600 focus:text-green-600',
          separator: true,
        })

        AVAILABLE_ACTIONS.push({
          label: 'Delete',
          icon: <Trash2 className='mr-2 h-4 w-4' />,
          onClick: handleDelete,
          permission: 'quotation:delete',
          variant: 'destructive',
          className: 'text-red-600 focus:text-red-600',
        })

        break

      case 'SUBMITTED':
        // SUBMITTED: View, Review, Accept, Reject
        AVAILABLE_ACTIONS.push({
          label: 'Review',
          icon: <FileCheck className='mr-2 h-4 w-4' />,
          onClick: handleReview,
          permission: 'quotation:review',
          className: 'text-purple-600 focus:text-purple-600',
          separator: true,
        })
        AVAILABLE_ACTIONS.push({
          label: 'Accept',
          icon: <CheckCircle className='mr-2 h-4 w-4' />,
          onClick: handleAccept,
          permission: 'quotation:accept',
          className: 'text-green-600 focus:text-green-600',
        })
        AVAILABLE_ACTIONS.push({
          label: 'Reject',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleReject,
          permission: 'quotation:reject',
          variant: 'destructive',
          className: 'text-red-600 focus:text-red-600',
        })
        break

      case 'UNDER_REVIEW':
        // UNDER_REVIEW: View, Accept, Reject, Request Clarification
        AVAILABLE_ACTIONS.push({
          label: 'Accept',
          icon: <CheckCircle className='mr-2 h-4 w-4' />,
          onClick: handleAccept,
          permission: 'quotation:accept',
          className: 'text-green-600 focus:text-green-600',
        })
        AVAILABLE_ACTIONS.push({
          label: 'Reject',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleReject,
          permission: 'quotation:reject',
          variant: 'destructive',
          className: 'text-red-600 focus:text-red-600',
        })

        break

      case 'ACCEPTED':
        // ACCEPTED: View only (read-only)
        // Awarding is done at RFQ level, not quotation level
        // No additional actions needed, only View is available
        break

      case 'REJECTED':
        // REJECTED: View only (read-only)
        // No additional actions needed, only View is available
        break
    }

    return AVAILABLE_ACTIONS
  }

  const AVAILABLE_ACTIONS = GET_AVAILABLE_ACTIONS()

  return (
    <Can permissions={['quotation:read']}>
      <div className='flex justify-end gap-2'>
        <Link
          to='/procurement/quotations/$id'
          params={{ id: quotation.id ?? '' }}
          search={(prev) => ({ ...prev })}
          // only visible if status is DRAFT
          className={cn(STATUS !== 'DRAFT' && 'hidden')}
        >
          <Button variant='ghost' size='icon' className='h-8 w-8'>
            <Edit className='h-4 w-4' />
            <span className='sr-only'>View Quotation</span>
          </Button>
        </Link>

        {AVAILABLE_ACTIONS.length > 0 && (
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
            <DropdownMenuContent align='end' className='w-[200px]'>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              {AVAILABLE_ACTIONS.map((action) => {
                return (
                  <div key={action.label}>
                    <Can
                      key={action.label}
                      permissions={[action.permission ?? '']}
                    >
                      <>
                        <DropdownMenuItem
                          onClick={action.onClick}
                          disabled={action.disabled}
                          className={action.className}
                        >
                          {action.icon}
                          {action.label}
                        </DropdownMenuItem>
                        {action.separator && <DropdownMenuSeparator />}
                      </>
                    </Can>
                  </div>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </Can>
  )
}
