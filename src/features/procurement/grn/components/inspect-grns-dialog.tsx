import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import { ModelsGoodsReceiptNote } from 'client'
import { toast } from 'sonner'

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type InspectGrnsDialogProps = {
  dialogData?: {
    data: ModelsGoodsReceiptNote
  }
}

const inspectSchema = z.object({
  decision: z.enum(['ACCEPT', 'REJECT', 'CONDITIONAL_ACCEPT']),
})

export function InspectGrnsDialog({ dialogData }: InspectGrnsDialogProps) {
  const { useInspectGrn } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: inspectGrn, isPending: isInspecting } = useInspectGrn()

  const handleInspect = async (values: z.infer<typeof inspectSchema>) => {
    const { user } = useAuthStore().auth

    if (!user) {
      toast.error('User not found')
      return
    }
    await inspectGrn({
      path: {
        id: dialogData?.data.id ?? '',
      },
      body: {
        inspector_id: user.id ?? '',
        //"ACCEPT" | "REJECT" | "CONDITIONAL_ACCEPT"
        decision: values.decision,
        grn_line_item_id: dialogData?.data.id ?? '',
      },
    })
    form.reset()
    closeDialog()
  }

  const form = useForm<z.infer<typeof inspectSchema>>({
    resolver: zodResolver(inspectSchema),
    defaultValues: {
      decision: 'ACCEPT',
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
        <form id='inspect-grn-form' onSubmit={form.handleSubmit(handleInspect)}>
          <FormField
            control={form.control}
            name='decision'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Decision *</FormLabel>
                <FormControl>
                  <Select
                    {...field}
                    onValueChange={field.onChange}
                    value={field.value ?? undefined}
                    defaultValue='ACCEPT'
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Select decision' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='ACCEPT'>ACCEPT</SelectItem>
                      <SelectItem value='REJECT'>REJECT</SelectItem>
                      <SelectItem value='CONDITIONAL_ACCEPT'>
                        CONDITIONAL_ACCEPT
                      </SelectItem>
                    </SelectContent>
                  </Select>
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
          form='inspect-grn-form'
          disabled={isInspecting}
        >
          Inspect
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
