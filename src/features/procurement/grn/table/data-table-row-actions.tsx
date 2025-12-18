import { useRouter } from '@tanstack/react-router'
import { Row } from '@tanstack/react-table'
import { useApi } from '@/api'
import { ModelsGoodsReceiptNote } from 'client'
import {
  Archive,
  CheckCircle,
  ClipboardCheck,
  Eye,
  MoreHorizontal,
  Package,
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
  row: Row<ModelsGoodsReceiptNote>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const grn = row.original
  const router = useRouter()
  const { openDialog } = useDialog()

  const { useCloseGrn } = useApi()
  const { mutateAsync: closeGrn } = useCloseGrn()
  const STATUS = grn.status as string

  // Correct GRN Flow:
  // PENDING_QC      → IN_INSPECTION → PASSED/PARTIAL_PASS/FAILED → PARTIAL_STOCK/STOCKED → CLOSED
  //                 ↓
  //                REJECTED

  // PENDING_QC - Received, awaiting quality inspection
  // IN_INSPECTION - Quality inspection in progress
  // PARTIAL_PASS - Some items passed, some failed
  // PASSED - All items passed inspection
  // FAILED - All items failed inspection
  // PARTIAL_STOCK - Partially added to stock
  // STOCKED - Fully added to inventory
  // REJECTED - Receipt rejected (can happen at various stages)
  // CLOSED - GRN closed and finalized

  // Handler functions - all console.log for now
  const handleView = () => {
    console.log('View GRN:', grn.id)
    router.navigate({
      to: '/procurement/grns/$id',
      params: { id: grn.id ?? '' },
    })
  }

  const handleStartInspection = async () => {
    openDialog('inspectGrns', {
      data: grn,
    })
  }

  const handleMarkPassed = () => {
    console.log('Mark GRN as Passed:', grn.id)
  }

  const handleMarkPartialPass = () => {
    console.log('Mark GRN as Partial Pass:', grn.id)
  }

  const handleMarkFailed = () => {
    console.log('Mark GRN as Failed:', grn.id)
  }

  const handleUpdateStock = () => {
    console.log('Update Stock for GRN:', grn.id)
  }

  const handlePartialStock = () => {
    console.log('Partial Stock Update for GRN:', grn.id)
  }

  const handleClose = async () => {
    await closeGrn({
      path: {
        id: grn.id ?? '',
      },
    })
  }

  const handleReject = () => {
    openDialog('rejectGrns', {
      data: grn,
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
      label: 'View Details',
      icon: <Eye className='mr-2 h-4 w-4' />,
      onClick: handleView,
      permission: 'grn:read',
    })

    // Status-specific actions
    switch (STATUS) {
      case 'PENDING_QC':
        // PENDING_QC: Can start inspection or reject
        AVAILABLE_ACTIONS.push({
          label: 'Start Inspection',
          icon: <ClipboardCheck className='mr-2 h-4 w-4' />,
          onClick: handleStartInspection,
          permission: 'grn:inspect',
          className: 'text-purple-600 focus:text-purple-600',
          separator: true,
        })
        AVAILABLE_ACTIONS.push({
          label: 'Reject',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleReject,
          permission: 'grn:reject',
          className: 'text-red-600 focus:text-red-600',
        })
        break

      case 'IN_INSPECTION':
        // IN_INSPECTION: Can mark as passed, partial pass, failed, or reject
        AVAILABLE_ACTIONS.push({
          label: 'Mark as Passed',
          icon: <CheckCircle className='mr-2 h-4 w-4' />,
          onClick: handleMarkPassed,
          permission: 'grn:inspect',
          className: 'text-green-600 focus:text-green-600',
          separator: true,
        })
        AVAILABLE_ACTIONS.push({
          label: 'Mark as Partial Pass',
          icon: <CheckCircle className='mr-2 h-4 w-4' />,
          onClick: handleMarkPartialPass,
          permission: 'grn:inspect',
          className: 'text-blue-600 focus:text-blue-600',
        })
        AVAILABLE_ACTIONS.push({
          label: 'Mark as Failed',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleMarkFailed,
          permission: 'grn:inspect',
          className: 'text-orange-600 focus:text-orange-600',
        })
        AVAILABLE_ACTIONS.push({
          label: 'Reject',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleReject,
          permission: 'grn:reject',
          className: 'text-red-600 focus:text-red-600',
          separator: true,
        })
        break

      case 'PASSED':
      case 'PARTIAL_PASS':
        // PASSED/PARTIAL_PASS: Can update stock (full or partial)
        AVAILABLE_ACTIONS.push({
          label: 'Update Stock (Full)',
          icon: <Package className='mr-2 h-4 w-4' />,
          onClick: handleUpdateStock,
          permission: 'grn:stock',
          className: 'text-emerald-600 focus:text-emerald-600',
          separator: true,
        })
        AVAILABLE_ACTIONS.push({
          label: 'Update Stock (Partial)',
          icon: <Package className='mr-2 h-4 w-4' />,
          onClick: handlePartialStock,
          permission: 'grn:stock',
          className: 'text-cyan-600 focus:text-cyan-600',
        })
        break

      case 'FAILED':
        // FAILED: Can only reject or close
        AVAILABLE_ACTIONS.push({
          label: 'Reject GRN',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleReject,
          permission: 'grn:reject',
          className: 'text-red-600 focus:text-red-600',
          separator: true,
        })
        AVAILABLE_ACTIONS.push({
          label: 'Close GRN',
          icon: <Archive className='mr-2 h-4 w-4' />,
          onClick: handleClose,
          permission: 'grn:close',
          className: 'text-slate-600 focus:text-slate-600',
        })
        break

      case 'PARTIAL_STOCK':
        // PARTIAL_STOCK: Can continue adding stock or close
        AVAILABLE_ACTIONS.push({
          label: 'Continue Stock Update',
          icon: <Package className='mr-2 h-4 w-4' />,
          onClick: handleUpdateStock,
          permission: 'grn:stock',
          className: 'text-emerald-600 focus:text-emerald-600',
          separator: true,
        })
        AVAILABLE_ACTIONS.push({
          label: 'Close GRN',
          icon: <Archive className='mr-2 h-4 w-4' />,
          onClick: handleClose,
          permission: 'grn:close',
          className: 'text-slate-600 focus:text-slate-600',
        })
        break

      case 'STOCKED':
        // STOCKED: Can only close
        AVAILABLE_ACTIONS.push({
          label: 'Close GRN',
          icon: <Archive className='mr-2 h-4 w-4' />,
          onClick: handleClose,
          permission: 'grn:close',
          className: 'text-slate-600 focus:text-slate-600',
          separator: true,
        })
        break

      case 'REJECTED':
      case 'CLOSED':
        // REJECTED/CLOSED: Read-only, no additional actions
        // Only View is available (already added above)
        break
    }

    return AVAILABLE_ACTIONS
  }

  const AVAILABLE_ACTIONS = GET_AVAILABLE_ACTIONS()

  return (
    <Can permissions={['grn:read']}>
      <div className='flex justify-end gap-2'>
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
              <DropdownMenuSeparator />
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
