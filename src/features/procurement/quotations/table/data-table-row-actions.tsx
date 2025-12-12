import { z } from 'zod'
import { Link, useRouter } from '@tanstack/react-router'
import { Row } from '@tanstack/react-table'
import { ModelsVendorQuotation } from 'client'
import {
  zPostProcurementQuotationsData,
  zPostProcurementRfqsData,
} from 'client/zod.gen'
import {
  Award,
  Box,
  CheckCircle,
  Download,
  Edit,
  Eye,
  FileCheck,
  MessageSquare,
  MoreHorizontal,
  Package,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react'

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
  const rfq = row.original
  const router = useRouter()
  // const { openDialog } = useDialog()

  // API hooks removed/commented out for UI-only mode as requested
  const isSubmitting = false

  const STATUS = rfq.status as ModelsVendorQuotation['status']

  console.log('STATUS', STATUS)

  //   Based on status:
  // DRAFT: View, Edit, Submit, Delete
  // SUBMITTED: View, Accept, Reject, Download PDF
  // UNDER_REVIEW: View, Accept, Reject, Request Clarification
  // ACCEPTED: View, Award, Reject
  // REJECTED: View (read-only)
  // AWARDED: View (read-only)

  const handleSubmit = async () => {
    // Mock submit
    console.log('Submit quotation:', rfq.id)
  }

  const handleAccept = async () => {
    // Mock accept
    console.log('Accept quotation:', rfq.id)
  }

  const handleReject = () => {
    // Mock reject
    console.log('Reject quotation:', rfq.id)
  }

  const handleAward = () => {
    // Mock award
    console.log('Award quotation:', rfq.id)
  }

  const handleRequestClarification = () => {
    // Mock request clarification
    console.log('Request clarification for quotation:', rfq.id)
  }

  const handleDownloadPDF = () => {
    // TODO: Implement PDF download
    console.log('Download PDF for quotation:', rfq.id)
  }

  const handleDelete = async () => {
    if (STATUS !== 'DRAFT') return
    console.log('Delete quotation:', rfq.id)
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
          params: { id: rfq.id ?? '' },
          search: (prev) => ({ ...prev }),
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
              to: '/procurement/quotations/$id/edit',
              params: { id: rfq.id ?? '' },
            })
          },
          permission: 'quotation:update',
        })
        AVAILABLE_ACTIONS.push({
          label: 'Submit',
          icon: <Send className='mr-2 h-4 w-4' />,
          onClick: handleSubmit,
          permission: 'quotation:submit',
          disabled: isSubmitting,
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
        // SUBMITTED: View, Accept, Reject, Download PDF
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
          className: 'text-red-600 focus:text-red-600',
          separator: true,
        })
        AVAILABLE_ACTIONS.push({
          label: 'Download PDF',
          icon: <Download className='mr-2 h-4 w-4' />,
          onClick: handleDownloadPDF,
          permission: 'quotation:read',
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
          className: 'text-red-600 focus:text-red-600',
        })
        AVAILABLE_ACTIONS.push({
          label: 'Request Clarification',
          icon: <MessageSquare className='mr-2 h-4 w-4' />,
          onClick: handleRequestClarification,
          permission: 'quotation:clarification',
          className: 'text-amber-600 focus:text-amber-600',
        })
        break

      case 'ACCEPTED':
        // ACCEPTED: View, Award, Reject
        AVAILABLE_ACTIONS.push({
          label: 'Award',
          icon: <Award className='mr-2 h-4 w-4' />,
          onClick: handleAward,
          permission: 'quotation:award',
          className: 'text-emerald-600 focus:text-emerald-600',
          separator: true,
        })
        AVAILABLE_ACTIONS.push({
          label: 'Reject',
          icon: <XCircle className='mr-2 h-4 w-4' />,
          onClick: handleReject,
          permission: 'quotation:reject',
          className: 'text-red-600 focus:text-red-600',
        })
        break

      case 'REJECTED':
      case 'AWARDED':
        // REJECTED & AWARDED: View only (read-only)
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
          params={{ id: rfq.id ?? '' }}
          search={(prev) => ({ ...prev })}
        >
          <Button variant='ghost' size='icon' className='h-8 w-8'>
            <Eye className='h-4 w-4' />
            <span className='sr-only'>View Quotation</span>
          </Button>
        </Link>

        {AVAILABLE_ACTIONS.length > 1 && (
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
              {AVAILABLE_ACTIONS.map((action, index) => {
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
                    <Can key={action.label} permissions={[action.permission]}>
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
