import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import { ModelsGoodsReceiptNote } from 'client'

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

type RejectGrnsDialogProps = {
  dialogData?: {
    data: ModelsGoodsReceiptNote
  }
}

const reasonSchema = z.object({
  reason: z
    .string()
    .min(1, 'Reason is required')
    .min(10, 'Reason must be at least 10 characters'),
})

export function RejectGrnsDialog({ dialogData }: RejectGrnsDialogProps) {
  const { useRejectGrn } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: rejectGrn, isPending: isRejecting } = useRejectGrn()

  const handleReject = async (values: z.infer<typeof reasonSchema>) => {
    await rejectGrn({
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
        <DialogTitle>Reject GRN !</DialogTitle>
        <DialogDescription>
          Reject this GRN: {dialogData?.data.grn_number}.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form id='reject-grn-form' onSubmit={form.handleSubmit(handleReject)}>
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
          form='reject-grn-form'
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
