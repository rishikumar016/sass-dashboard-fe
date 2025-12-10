import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import { ModelsMaterialRequest } from 'client'

import { useAuthStore } from '@/stores/auth-store'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'

// Zod schemas for each action
const rejectSchema = z.object({
  rejection_reason: z
    .string()
    .min(1, 'Rejection reason is required')
    .min(10, 'Rejection reason must be at least 10 characters'),
})

const cancelSchema = z.object({
  cancellation_reason: z
    .string()
    .min(1, 'Cancellation reason is required')
    .min(10, 'Cancellation reason must be at least 10 characters'),
})

type RejectFormValues = z.infer<typeof rejectSchema>
type CancelFormValues = z.infer<typeof cancelSchema>

type ResolveMaterialStatusDialogProps = {
  dialogData?: {
    data: ModelsMaterialRequest
    status: 'APPROVED' | 'REJECTED' | 'CANCELLED'
  }
}

export function ResolveMaterialStatusDialog({
  dialogData,
}: ResolveMaterialStatusDialogProps) {
  const {
    useApproveMaterialRequest,
    useRejectMaterialRequest,
    useCancelMaterialRequest,
  } = useApi()

  const user = useAuthStore.getState().auth.user
  const { closeDialog } = useDialog()

  const { mutateAsync: approveMaterialRequest, isPending: isApproving } =
    useApproveMaterialRequest()

  const { mutateAsync: rejectMaterialRequest, isPending: isRejecting } =
    useRejectMaterialRequest()

  const { mutateAsync: cancelMaterialRequest, isPending: isCancelling } =
    useCancelMaterialRequest()

  // Forms for reject and cancel actions
  const rejectForm = useForm<RejectFormValues>({
    resolver: zodResolver(rejectSchema),
    defaultValues: {
      rejection_reason: '',
    },
  })

  const cancelForm = useForm<CancelFormValues>({
    resolver: zodResolver(cancelSchema),
    defaultValues: {
      cancellation_reason: '',
    },
  })

  const onApprove = async () => {
    closeDialog()
    await approveMaterialRequest({
      path: {
        id: dialogData?.data?.id ?? '',
      },
      body: {
        approved_by: user?.id ?? '',
      },
    })
  }

  const onReject = async (values: RejectFormValues) => {
    closeDialog()
    await rejectMaterialRequest({
      path: {
        id: dialogData?.data?.id ?? '',
      },
      body: {
        rejected_by: user?.id ?? '',
        rejection_reason: values.rejection_reason,
      },
    })
  }

  const onCancel = async (values: CancelFormValues) => {
    closeDialog()
    await cancelMaterialRequest({
      path: {
        id: dialogData?.data?.id ?? '',
      },
      body: {
        cancelled_by: user?.id ?? '',
        cancellation_reason: values.cancellation_reason,
      },
    })
  }

  // Render different forms based on status
  const renderApproveForm = () => (
    <div>
      <div className='py-4'>
        <p className='text-muted-foreground text-sm'>
          Are you sure you want to approve this material request?
        </p>
      </div>

      <DialogFooter className='flex w-full justify-end gap-2'>
        <DialogClose asChild>
          <Button variant='outline' disabled={isApproving}>
            Cancel
          </Button>
        </DialogClose>
        <Button
          onClick={onApprove}
          disabled={isApproving}
          className='bg-green-600 hover:bg-green-700'
        >
          {isApproving ? 'Approving...' : 'Approve Request'}
        </Button>
      </DialogFooter>
    </div>
  )

  const renderRejectForm = () => (
    <Form {...rejectForm}>
      <form
        id='reject-material-request-form'
        onSubmit={rejectForm.handleSubmit(onReject)}
      >
        <div className='space-y-4 py-4'>
          <FormField
            control={rejectForm.control}
            name='rejection_reason'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rejection Reason *</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder='Please provide a detailed reason for rejection...'
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <DialogFooter className='flex w-full justify-end gap-2'>
          <DialogClose asChild>
            <Button variant='outline' disabled={isRejecting}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type='submit'
            form='reject-material-request-form'
            disabled={isRejecting}
            variant='destructive'
          >
            {isRejecting ? 'Rejecting...' : 'Reject Request'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )

  const renderCancelForm = () => (
    <Form {...cancelForm}>
      <form
        id='cancel-material-request-form'
        onSubmit={cancelForm.handleSubmit(onCancel)}
      >
        <div className='space-y-4 py-4'>
          <FormField
            control={cancelForm.control}
            name='cancellation_reason'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cancellation Reason *</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder='Please provide a detailed reason for cancellation...'
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <DialogFooter className='flex w-full justify-end gap-2'>
          <DialogClose asChild>
            <Button variant='outline' disabled={isCancelling}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type='submit'
            form='cancel-material-request-form'
            disabled={isCancelling}
            className='bg-orange-600 hover:bg-orange-700'
          >
            {isCancelling ? 'Cancelling...' : 'Cancel Request'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )

  const getDialogTitle = () => {
    switch (dialogData?.status) {
      case 'APPROVED':
        return 'Approve Material Request: ' + dialogData?.data?.request_number
      case 'REJECTED':
        return 'Reject Material Request: ' + dialogData?.data?.request_number
      case 'CANCELLED':
        return 'Cancel Material Request: ' + dialogData?.data?.request_number
      default:
        return 'Resolve Material Request: ' + dialogData?.data?.request_number
    }
  }

  const getDialogDescription = () => {
    switch (dialogData?.status) {
      case 'APPROVED':
        return `You are about to approve material request: ${dialogData?.data?.title}`
      case 'REJECTED':
        return `You are about to reject material request: ${dialogData?.data?.title}`
      case 'CANCELLED':
        return `You are about to cancel material request: ${dialogData?.data?.title}`
      default:
        return `Resolve material request: ${dialogData?.data?.title}`
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{getDialogTitle()}</DialogTitle>
        <DialogDescription>{getDialogDescription()}</DialogDescription>
      </DialogHeader>

      {dialogData?.status === 'APPROVED' && renderApproveForm()}
      {dialogData?.status === 'REJECTED' && renderRejectForm()}
      {dialogData?.status === 'CANCELLED' && renderCancelForm()}
    </DialogContent>
  )
}
