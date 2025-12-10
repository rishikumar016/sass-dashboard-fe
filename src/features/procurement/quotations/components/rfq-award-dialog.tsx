import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'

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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

const awardSchema = z.object({
  quotation_id: z
    .string()
    .min(1, 'Quotation ID is required')
    .uuid('Invalid quotation ID format'),
  reason: z
    .string()
    .min(1, 'Award reason is required')
    .min(10, 'Award reason must be at least 10 characters'),
})

type AwardFormValues = z.infer<typeof awardSchema>

type RfqAwardDialogProps = {
  dialogData?: {
    rfqId: string
    rfqNumber?: string
    title?: string
  }
}

export function RfqAwardDialog({ dialogData }: RfqAwardDialogProps) {
  const { useAwardRfq } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: awardRfq, isPending: isAwarding } = useAwardRfq()

  const form = useForm<AwardFormValues>({
    resolver: zodResolver(awardSchema),
    defaultValues: {
      quotation_id: '',
      reason: '',
    },
  })

  const onSubmit = async (values: AwardFormValues) => {
    if (!dialogData?.rfqId) return

    closeDialog()
    await awardRfq({
      path: {
        id: dialogData.rfqId,
      },
      body: {
        quotation_id: values.quotation_id,
        reason: values.reason,
      },
    })
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>
          Award RFQ: {dialogData?.rfqNumber || dialogData?.rfqId}
        </DialogTitle>
        <DialogDescription>
          Award this RFQ to a vendor quotation. Select the quotation and provide
          a reason for the award.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          id='award-rfq-form'
          onSubmit={form.handleSubmit(onSubmit)}
          className='space-y-4'
        >
          <FormField
            control={form.control}
            name='quotation_id'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quotation ID *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder='Enter quotation UUID...'
                    type='text'
                  />
                </FormControl>
                <FormMessage />
                <p className='text-muted-foreground text-xs'>
                  Enter the UUID of the quotation to award
                </p>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='reason'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Award Reason *</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder='Please provide a detailed reason for awarding this quotation...'
                    rows={4}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter className='flex w-full justify-end gap-2'>
            <DialogClose asChild>
              <Button variant='outline' disabled={isAwarding}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type='submit'
              form='award-rfq-form'
              disabled={isAwarding}
              className='bg-emerald-600 hover:bg-emerald-700'
            >
              {isAwarding ? 'Awarding...' : 'Award RFQ'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  )
}
