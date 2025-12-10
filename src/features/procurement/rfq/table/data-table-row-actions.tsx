import { z } from 'zod'
import { Link, useRouter } from '@tanstack/react-router'
import { Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { zPostProcurementRfqsData } from 'client/zod.gen'
import {
  Award,
  Box,
  CheckCircle,
  Edit,
  Eye,
  FileCheck,
  MoreHorizontal,
  Package,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react'

import { useAuthStore } from '@/stores/auth-store'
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

type ModelsRfq = z.infer<typeof zPostProcurementRfqsData>['body'] & {
  id: string
  status?: string
  rfq_number?: string
  items?: Array<{ id: string }>
  quotations_received_count?: number
  quotation_deadline?: string
}

interface DataTableRowActionsProps {
  row: Row<ModelsRfq>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const rfq = row.original
  const router = useRouter()
  const { openDialog } = useDialog()
  const user = useAuthStore((state) => state.auth.user)

  const {
    useDeleteRfq,
    usePublishRfq,
    useEvaluateRfq,
    useCompleteEvaluation,
    useCloseRfq,
    useMarkQuotationsReceived,
  } = useApi()

  const { mutateAsync: deleteRfq } = useDeleteRfq()
  const { mutateAsync: publishRfq, isPending: isPublishing } = usePublishRfq()
  const { mutateAsync: evaluateRfq } = useEvaluateRfq()
  const { mutateAsync: completeEvaluation } = useCompleteEvaluation()
  const { mutateAsync: closeRfq } = useCloseRfq()
  const { mutateAsync: markQuotationsReceived } = useMarkQuotationsReceived()

  const status = rfq.status || 'DRAFT'
  const itemsCount = rfq.items?.length || 0

  // Check if can publish (must have items and future deadline)
  const canPublish =
    status === 'DRAFT' &&
    itemsCount > 0 &&
    rfq.quotation_deadline &&
    new Date(rfq.quotation_deadline) > new Date()

  // Check if can cancel (not awarded, closed, or already cancelled)
  const canCancel =
    status !== 'AWARDED' && status !== 'CLOSED' && status !== 'CANCELLED'

  // Check if can edit (only draft)
  const canEdit = status === 'DRAFT'

  const handlePublish = async () => {
    if (!canPublish) return
    await publishRfq({
      path: { id: rfq.id ?? '' },
      body: undefined,
    })
  }

  const handleCancel = () => {
    openDialog('rfqCancel', {
      rfqId: rfq.id ?? '',
      rfqNumber: rfq.rfq_number,
      title: rfq.title,
    })
  }

  const handleAward = () => {
    openDialog('rfqAward', {
      rfqId: rfq.id ?? '',
      rfqNumber: rfq.rfq_number,
      title: rfq.title,
    })
  }

  const handleEvaluate = async () => {
    if (!user?.id) return
    await evaluateRfq({
      path: { id: rfq.id ?? '' },
      body: {
        evaluated_by: user.id,
      },
    })
  }

  const handleCompleteEvaluation = async () => {
    if (!user?.id) return
    await completeEvaluation({
      path: { id: rfq.id ?? '' },
      body: {
        evaluated_by: user.id,
      },
    })
  }

  const handleClose = async () => {
    if (!user?.id) return
    await closeRfq({
      path: { id: rfq.id ?? '' },
      body: {
        closed_by: user.id,
      },
    })
  }

  const handleMarkQuotationsReceived = async () => {
    await markQuotationsReceived({
      path: { id: rfq.id ?? '' },
      body: undefined,
    })
  }

  const handleDelete = async () => {
    if (status !== 'DRAFT' && status !== 'CANCELLED') return
    await deleteRfq({
      path: { id: rfq.id ?? '' },
    })
  }

  // Get available actions based on status
  const getAvailableActions = () => {
    const actions: Array<{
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
    actions.push({
      label: 'View',
      icon: <Eye className='mr-2 h-4 w-4' />,
      onClick: () => {},
      permission: 'rfq:read',
    })
    // Manage items action - always available
    actions.push({
      label: 'Manage Items',
      icon: <Box className='mr-2 h-4 w-4' />,
      onClick: () => {
        router.navigate({
          to: '/procurement/rfqs/$id/items',
          params: { id: rfq.id ?? '' },
          search: (prev) => ({ ...prev }),
        })
      },
      permission: 'rfq:read',
      separator: true,
    })

    // Status-specific actions
    switch (status) {
      case 'DRAFT':
        if (canEdit) {
          actions.push({
            label: 'Edit',
            icon: <Edit className='mr-2 h-4 w-4' />,
            onClick: () => {
              router.navigate({
                to: '/procurement/rfqs/$id',
                params: { id: rfq.id ?? '' },
              })
            },
            permission: 'rfq:update',
          })
        }
        if (canPublish) {
          actions.push({
            label: 'Publish',
            icon: <Send className='mr-2 h-4 w-4' />,
            onClick: handlePublish,
            permission: 'rfq:publish',
            disabled: isPublishing,
            className: 'text-blue-600',
            separator: true,
          })
        }
        break

      case 'PUBLISHED':
        actions.push({
          label: 'Mark Quotations Received',
          icon: <Package className='mr-2 h-4 w-4' />,
          onClick: handleMarkQuotationsReceived,
          permission: 'rfq:update',
          className: 'text-amber-600',
          separator: true,
        })
        break

      case 'QUOTATIONS_RECEIVED':
        // If status is QUOTATIONS_RECEIVED, quotations have been received
        // Show Start Evaluation action regardless of count
        actions.push({
          label: 'Start Evaluation',
          icon: <FileCheck className='mr-2 h-4 w-4' />,
          onClick: handleEvaluate,
          permission: 'rfq:evaluate',
          className: 'text-purple-600',
          separator: true,
        })
        break

      case 'UNDER_EVALUATION':
        actions.push({
          label: 'Complete Evaluation',
          icon: <CheckCircle className='mr-2 h-4 w-4' />,
          onClick: handleCompleteEvaluation,
          permission: 'rfq:evaluate',
          className: 'text-indigo-600',
          separator: true,
        })
        break

      case 'EVALUATED':
        actions.push({
          label: 'Award',
          icon: <Award className='mr-2 h-4 w-4' />,
          onClick: handleAward,
          permission: 'rfq:award',
          className: 'text-emerald-600',
          separator: true,
        })
        break

      case 'AWARDED':
        actions.push({
          label: 'Close',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleClose,
          permission: 'rfq:update',
          className: 'text-teal-600',
          separator: true,
        })
        break
    }

    // Cancel action (available for most statuses)
    if (canCancel) {
      actions.push({
        label: 'Cancel',
        icon: <X className='mr-2 h-4 w-4' />,
        onClick: handleCancel,
        permission: 'rfq:cancel',
        variant: 'destructive',
        className: 'text-red-600',
      })
    }

    // Delete action (only for draft or cancelled)
    if (status === 'DRAFT' || status === 'CANCELLED') {
      actions.push({
        label: 'Delete',
        icon: <Trash2 className='mr-2 h-4 w-4' />,
        onClick: handleDelete,
        permission: 'rfq:delete',
        variant: 'destructive',
        className: 'text-red-600',
      })
    }

    return actions
  }

  const actions = getAvailableActions()

  return (
    <Can permissions={['rfq:read']}>
      <div className='flex justify-end gap-2'>
        <Link
          to='/procurement/rfqs/$id'
          params={{ id: rfq.id ?? '' }}
          search={(prev) => ({ ...prev })}
        >
          <Button variant='ghost' size='icon' className='h-8 w-8'>
            <Edit className='h-4 w-4' />
            <span className='sr-only'>Edit RFQ</span>
          </Button>
        </Link>

        {actions.length > 1 && (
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
              {actions.map((action, index) => {
                // Skip the first action (View) as it's already shown as a button
                if (index === 0) return null

                const content = (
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
                )

                if (action.permission) {
                  return (
                    <Can key={action.label} permission={action.permission}>
                      {content}
                    </Can>
                  )
                }

                return <div key={action.label}>{content}</div>
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </Can>
  )
}
