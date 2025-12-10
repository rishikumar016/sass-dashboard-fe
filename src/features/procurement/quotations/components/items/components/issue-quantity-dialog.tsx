import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import { ModelsMaterialRequestItem } from 'client'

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
import { Input } from '@/components/ui/input'

type IssueQuantityDialogProps = {
  dialogData?: {
    item: ModelsMaterialRequestItem
    maxQuantity: number
  }
}

export function IssueQuantityDialog({ dialogData }: IssueQuantityDialogProps) {
  const { useIssueQuantity } = useApi()

  const user = useAuthStore.getState().auth.user
  const { closeDialog } = useDialog()

  const { mutateAsync: issueQuantity } = useIssueQuantity()

  const issueQuantitySchema = z.object({
    quantity: z.string().refine(
      (val) => {
        const num = Number(val)
        return (
          !Number.isNaN(num) &&
          num > 0 &&
          num <= (dialogData?.maxQuantity ?? Infinity)
        )
      },
      {
        message: `Quantity must be between 1 and ${dialogData?.maxQuantity ?? 0}`,
      }
    ),
  })

  type IssueQuantityFormValues = z.infer<typeof issueQuantitySchema>

  const form = useForm<IssueQuantityFormValues>({
    resolver: zodResolver(issueQuantitySchema),
    defaultValues: {
      quantity: '',
    },
  })

  const onIssueQuantity = async (values: IssueQuantityFormValues) => {
    closeDialog()
    await issueQuantity({
      path: {
        id: dialogData?.item?.material_request?.id ?? '',
        item_id: dialogData?.item?.id ?? '',
      },
      body: {
        quantity: Number(values.quantity),
        issued_by: user?.id ?? '',
      },
    })
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>
          Issue Quantity for Material Request:{' '}
          {dialogData?.item?.material_request?.request_number}
        </DialogTitle>
        <DialogDescription>
          {' '}
          Are you sure you want to issue quantity for this material
          request?{' '}
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          id='issue-quantity-form'
          onSubmit={form.handleSubmit(onIssueQuantity)}
        >
          <div className='space-y-4 py-4'>
            <FormField
              control={form.control}
              name='quantity'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity *</FormLabel>
                  <FormControl>
                    <Input
                      type='string'
                      {...field}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder='Please provide the quantity to be issued...'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <DialogFooter className='flex w-full justify-end gap-2'>
            <DialogClose asChild>
              <Button variant='outline'>Cancel</Button>
            </DialogClose>
            <Button
              type='submit'
              form='issue-quantity-form'
              className='bg-green-600 hover:bg-green-700'
            >
              Issue Quantity
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  )
}
