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

type RejectPoDialogProps = {
  dialogData?: {
    data: ModelsPurchaseOrder
  }
}

const reasonSchema = z.object({
  reason: z
    .string()
    .min(1, 'Reason is required')
    .min(10, 'Reason must be at least 10 characters'),
})

export function RejectPoDialog({ dialogData }: RejectPoDialogProps) {
  const { useRejectPurchaseOrder } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: rejectPo, isPending: isRejecting } =
    useRejectPurchaseOrder()

  const handleReject = async (values: z.infer<typeof reasonSchema>) => {
    await rejectPo({
      path: {
        id: dialogData?.data.id ?? '',
      },
      body: {
        reason: values.reason,
      },
    })
    form.reset()
    closeDialog()
  }

  const form = useForm<z.infer<typeof reasonSchema>>({
    resolver: zodResolver(reasonSchema),
    defaultValues: {
      reason: '',
    },
  })

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Reject Purchase Order !</DialogTitle>
        <DialogDescription>
          Reject this purchase order: {dialogData?.data.po_number}.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form id='reject-po-form' onSubmit={form.handleSubmit(handleReject)}>
          <FormField
            control={form.control}
            name='reason'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Reason *</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder='Please provide a reason for rejection...'
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
      <DialogFooter>
        <Button
          className='bg-red-600 text-white hover:bg-red-700'
          type='submit'
          form='reject-po-form'
          disabled={isRejecting}
        >
          Reject
        </Button>
        <DialogClose asChild>
          <Button type='button' variant='outline'>
            Close
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  )
}
