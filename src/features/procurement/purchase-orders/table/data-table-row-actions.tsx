import { useNavigate } from '@tanstack/react-router'
import { Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsPurchaseOrder } from 'client/types.gen'
import {
  CheckCircle,
  ClipboardList,
  Edit,
  List,
  Lock,
  MoreHorizontal,
  Package,
  RotateCcw,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react'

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
  row: Row<ModelsPurchaseOrder>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const po = row.original
  const STATUS = po.status as string
  const { openDialog } = useDialog()
  const navigate = useNavigate()

  const {
    useCancelPurchaseOrder,
    useClosePurchaseOrder,
    useReopenPurchaseOrder,
    useIssuePurchaseOrder,
    useSubmitPurchaseOrder,
    useDeletePurchaseOrder,
  } = useApi()

  const { mutateAsync: cancelPurchaseOrder } = useCancelPurchaseOrder()
  const { mutateAsync: closePurchaseOrder } = useClosePurchaseOrder()
  const { mutateAsync: reopenPurchaseOrder } = useReopenPurchaseOrder()
  const { mutateAsync: issuePurchaseOrder } = useIssuePurchaseOrder()
  const { mutateAsync: submitPurchaseOrder } = useSubmitPurchaseOrder()
  const { mutateAsync: deletePurchaseOrder } = useDeletePurchaseOrder()

  // PO STATUS FLOW:
  // DRAFT → Submit for Approval → SUBMITTED → Approve → APPROVED → Issue to Vendor → ISSUED
  //                                         ↓ Reject
  //                                      REJECTED
  // ISSUED → Create GRN → PARTIALLY_RECEIVED → Create GRN (for remaining) → RECEIVED → Close PO → CLOSED
  // CLOSED → Reopen (if needed)
  // Any active status → Cancel → CANCELLED

  const handleEdit = () => {
    navigate({
      to: '/procurement/purchase-orders/$id',
      params: { id: po.id ?? '' },
      search: (prev) => ({ ...prev }),
    })
  }

  const handleSubmitForApproval = async () => {
    await submitPurchaseOrder({
      path: {
        id: po.id ?? '',
      },
    })
  }

  const handleDelete = async () => {
    await deletePurchaseOrder({
      path: {
        id: po.id ?? '',
      },
    })
  }

  const handleApprove = () => {
    console.log('Approve PO:', po.id)
    openDialog('approvePo', {
      data: po,
    })
  }

  const handleReject = () => {
    console.log('Reject PO:', po.id)
    openDialog('rejectPo', {
      data: po,
    })
  }

  const handleIssueToVendor = async () => {
    await issuePurchaseOrder({
      path: {
        id: po.id ?? '',
      },
    })
  }

  const handleCancel = async () => {
    await cancelPurchaseOrder({
      path: {
        id: po.id ?? '',
      },
      body: {},
    })
  }

  const handleCreateGRN = () => {
    // navigate({
    //   to: '/procurement/purchase-orders/$id/grn',
    //   params: {
    //     id: po.id ?? '',
    //   },
    // })
  }

  const handleManageLines = () => {
    navigate({
      to: '/procurement/purchase-orders/$id/lines',
      params: { id: po.id ?? '' },
      search: (prev) => ({ ...prev }),
    })
  }

  const handleClosePO = async () => {
    await closePurchaseOrder({
      path: {
        id: po.id ?? '',
      },
    })
  }

  const handleReopen = async () => {
    await reopenPurchaseOrder({
      path: {
        id: po.id ?? '',
      },
    })
  }

  // GET AVAILABLE ACTIONS BASED ON STATUS
  const GET_AVAILABLE_ACTIONS = () => {
    const ACTIONS: Array<{
      label: string
      icon: React.ReactNode
      onClick: () => void
      permission?: string
      className?: string
      separator?: boolean
    }> = []

    // View action - always available for all statuses
    // ACTIONS.push({
    //   label: 'View',
    //   icon: <Eye className='mr-2 h-4 w-4' />,
    //   onClick: handleView,
    //   permission: 'purchase_order:read',
    // })

    switch (STATUS) {
      case 'DRAFT':
        // DRAFT: View, Edit, Submit for Approval, Delete
        ACTIONS.push({
          label: 'Edit',
          icon: <Edit className='mr-2 h-4 w-4' />,
          onClick: handleEdit,
          permission: 'purchase_order:update',
          separator: true,
        })
        ACTIONS.push({
          label: 'Manage Lines',
          icon: <List className='mr-2 h-4 w-4' />,
          onClick: handleManageLines,
          permission: 'purchase_order:update',
          className: 'text-blue-600 focus:text-blue-600',
        })

        ACTIONS.push({
          label: 'Submit for Approval',
          icon: <Send className='mr-2 h-4 w-4' />,
          onClick: handleSubmitForApproval,
          permission: 'purchase_order:submit',
          className: 'text-green-600 focus:text-green-600',
          separator: true,
        })
        ACTIONS.push({
          label: 'Delete',
          icon: <Trash2 className='mr-2 h-4 w-4' />,
          onClick: handleDelete,
          permission: 'purchase_order:delete',
          className: 'text-red-600 focus:text-red-600',
        })
        break

      case 'SUBMITTED':
      case 'PENDING_APPROVAL':
        // SUBMITTED: View, Approve, Reject
        ACTIONS.push({
          label: 'Approve',
          icon: <CheckCircle className='mr-2 h-4 w-4' />,
          onClick: handleApprove,
          permission: 'purchase_order:approve',
          className: 'text-green-600 focus:text-green-600',
        })
        ACTIONS.push({
          label: 'Reject',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleReject,
          permission: 'purchase_order:reject',
          className: 'text-red-600 focus:text-red-600',
        })
        break

      case 'APPROVED':
        // APPROVED: View, Issue to Vendor, Cancel
        ACTIONS.push({
          label: 'Issue to Vendor',
          icon: <Send className='mr-2 h-4 w-4' />,
          onClick: handleIssueToVendor,
          permission: 'purchase_order:issue',
          className: 'text-blue-600 focus:text-blue-600',
          separator: true,
        })
        ACTIONS.push({
          label: 'Cancel',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleCancel,
          permission: 'purchase_order:cancel',
          className: 'text-red-600 focus:text-red-600',
        })
        break

      case 'ISSUED':
        // ISSUED: View, Create GRN, Cancel
        ACTIONS.push({
          label: 'Create GRN',
          icon: <ClipboardList className='mr-2 h-4 w-4' />,
          onClick: handleCreateGRN,
          permission: 'purchase_order:receive',
          className: 'text-green-600 focus:text-green-600',
          separator: true,
        })
        ACTIONS.push({
          label: 'Cancel',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleCancel,
          permission: 'purchase_order:cancel',
          className: 'text-red-600 focus:text-red-600',
        })
        break

      case 'PARTIALLY_RECEIVED':
        // PARTIALLY_RECEIVED: View, Create GRN (for remaining), Cancel
        ACTIONS.push({
          label: 'Create GRN (Remaining)',
          icon: <Package className='mr-2 h-4 w-4' />,
          onClick: handleCreateGRN,
          permission: 'purchase_order:receive',
          className: 'text-green-600 focus:text-green-600',
          separator: true,
        })
        ACTIONS.push({
          label: 'Cancel',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleCancel,
          permission: 'purchase_order:cancel',
          className: 'text-red-600 focus:text-red-600',
        })
        break

      case 'RECEIVED':
        // RECEIVED: View, Close PO
        ACTIONS.push({
          label: 'Close PO',
          icon: <Lock className='mr-2 h-4 w-4' />,
          onClick: handleClosePO,
          permission: 'purchase_order:close',
          className: 'text-purple-600 focus:text-purple-600',
        })
        break

      case 'CLOSED':
        // CLOSED: View, Reopen (if needed)
        ACTIONS.push({
          label: 'Reopen',
          icon: <RotateCcw className='mr-2 h-4 w-4' />,
          onClick: handleReopen,
          permission: 'purchase_order:reopen',
          className: 'text-amber-600 focus:text-amber-600',
        })
        break

      case 'REJECTED':
        // REJECTED: View (read-only)
        // No additional actions
        break

      case 'CANCELLED':
        // CANCELLED: View (read-only)
        // No additional actions
        break
    }

    return ACTIONS
  }

  const AVAILABLE_ACTIONS = GET_AVAILABLE_ACTIONS()

  return (
    <Can permissions={['purchase_order:read']}>
      <div className='flex justify-end'>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8'
          onClick={handleEdit}
        >
          <Edit className='h-4 w-4' />
          <span className='sr-only'>Edit Purchase Order</span>
        </Button>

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
            <DropdownMenuSeparator />
            {AVAILABLE_ACTIONS.map((action) => (
              <div key={action.label}>
                <Can permissions={[action.permission ?? '']}>
                  <>
                    <DropdownMenuItem
                      onClick={action.onClick}
                      className={action.className}
                    >
                      {action.icon}
                      {action.label}
                    </DropdownMenuItem>
                    {action.separator && <DropdownMenuSeparator />}
                  </>
                </Can>
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Can>
  )
}
