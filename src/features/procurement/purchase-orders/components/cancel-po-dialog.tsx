import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import { ModelsPurchaseOrder } from 'client/types.gen'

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

type CancelPoDialogProps = {
  dialogData?: {
    data: ModelsPurchaseOrder
  }
}

export function CancelPoDialog({ dialogData }: CancelPoDialogProps) {
  const { useCancelPurchaseOrder } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: cancelPo, isPending: isCancelling } =
    useCancelPurchaseOrder()

  const form = useForm<CancelFormValues>({
    resolver: zodResolver(cancelSchema),
    defaultValues: {
      reason: '',
    },
  })

  const onSubmit = async (values: CancelFormValues) => {
    if (!dialogData?.data.id) return

    closeDialog()
    await cancelPo({
      path: {
        id: dialogData.data.id,
      },
      body: {
        reason: values.reason,
      },
    })
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>
          Cancel Purchase Order: {dialogData?.data.po_number}
        </DialogTitle>
        <DialogDescription>
          You are about to cancel Purchase Order: {dialogData?.data.po_number}
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          id='cancel-po-form'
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
              form='cancel-po-form'
              disabled={isCancelling}
              className='bg-orange-600 hover:bg-orange-700'
            >
              {isCancelling ? 'Cancelling...' : 'Cancel Purchase Order'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  )
}
