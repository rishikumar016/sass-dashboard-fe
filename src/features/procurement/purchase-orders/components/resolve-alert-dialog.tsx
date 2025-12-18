import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import { ModelsReorderAlert } from 'client'
import {
  zHandlersResolveReorderAlertRequest,
  zModelsReorderAlertStatus,
} from 'client/zod.gen'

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type ResolveAlertDialogProps = {
  dialogData?: {
    data: ModelsReorderAlert
  }
}

export function ResolveAlertDialog({ dialogData }: ResolveAlertDialogProps) {
  const { useResolveReorderAlert } = useApi()
  const { mutateAsync: resolveReorderAlert } = useResolveReorderAlert()

  // INITIALIZE FORM
  const form = useForm<z.infer<typeof zHandlersResolveReorderAlertRequest>>({
    resolver: zodResolver(zHandlersResolveReorderAlertRequest),
    defaultValues: {
      status: dialogData?.data?.status,
      purchase_order_no: dialogData?.data?.purchase_order_no,
    },
  })

  // SUBMIT FORM
  const onSubmit = async (
    values: z.infer<typeof zHandlersResolveReorderAlertRequest>
  ) => {
    await resolveReorderAlert({
      path: {
        id: dialogData?.data?.id as string,
      },
      body: values,
    })
  }

  return (
    <>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resolve Reorder Alert</DialogTitle>
          <DialogDescription>
            Resolve alert for selected item: {dialogData?.data?.item?.name}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form id='resolve-alert-form' onSubmit={form.handleSubmit(onSubmit)}>
            <div className='grid grid-cols-2 items-center gap-4 space-y-4 py-4'>
              <FormField
                control={form.control}
                name='status'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger id='status' className='w-full'>
                          <SelectValue placeholder='Select status' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className='w-full'>
                        {zModelsReorderAlertStatus.options.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='purchase_order_no'
                render={({ field }) => (
                  <FormItem className='mb-4'>
                    <FormLabel>Purchase Order No</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder='PO-2024-001' />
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
              <Button type='submit' form='resolve-alert-form'>
                Resolve Alert
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </>
  )
}
