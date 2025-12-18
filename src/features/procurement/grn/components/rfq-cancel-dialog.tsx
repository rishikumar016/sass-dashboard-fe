import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'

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

const cancelSchema = z.object({
  reason: z
    .string()
    .min(1, 'Cancellation reason is required')
    .min(10, 'Cancellation reason must be at least 10 characters'),
})

type CancelFormValues = z.infer<typeof cancelSchema>

type RfqCancelDialogProps = {
  dialogData?: {
    rfqId: string
    rfqNumber?: string
    title?: string
  }
}

export function RfqCancelDialog({ dialogData }: RfqCancelDialogProps) {
  const { useCancelRfq } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: cancelRfq, isPending: isCancelling } = useCancelRfq()

  const form = useForm<CancelFormValues>({
    resolver: zodResolver(cancelSchema),
    defaultValues: {
      reason: '',
    },
  })

  const onSubmit = async (values: CancelFormValues) => {
    if (!dialogData?.rfqId) return

    // get user id from auth store
    const user = useAuthStore.getState().auth.user
    if (!user?.id) return

    closeDialog()
    await cancelRfq({
      path: {
        id: dialogData.rfqId,
      },
      body: {
        cancelled_by: user.id,
        reason: values.reason,
      },
    })
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>
          Cancel RFQ: {dialogData?.rfqNumber || dialogData?.rfqId}
        </DialogTitle>
        <DialogDescription>
          You are about to cancel RFQ: {dialogData?.title || 'Untitled RFQ'}
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          id='cancel-rfq-form'
          onSubmit={form.handleSubmit(onSubmit)}
          className='space-y-4'
        >
          <FormField
            control={form.control}
            name='reason'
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

          <DialogFooter className='flex w-full justify-end gap-2'>
            <DialogClose asChild>
              <Button variant='outline' disabled={isCancelling}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type='submit'
              form='cancel-rfq-form'
              disabled={isCancelling}
              className='bg-orange-600 hover:bg-orange-700'
            >
              {isCancelling ? 'Cancelling...' : 'Cancel RFQ'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  )
}
