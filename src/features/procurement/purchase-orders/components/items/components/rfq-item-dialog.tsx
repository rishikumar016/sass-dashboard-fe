import { useEffect } from 'react'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsItem } from 'client'
import { zServicesCreateRfqItemDto } from 'client/zod.gen'
import { Edit } from 'lucide-react'

import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogContent,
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
import { Textarea } from '@/components/ui/textarea'

type RfqItemFormDialogProps = {
  dialogId?: string
  dialogData?: {
    item?: any
    mode?: 'add' | 'edit'
  }
}

const route = getRouteApi('/_authenticated/procurement/rfqs/$id/items/')

export function RfqItemFormDialog({
  dialogId,
  dialogData,
}: RfqItemFormDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const { id: rfqId } = route.useParams()

  const { useItems, useCreateRfqItem, useUpdateRfqItem } = useApi()
  const { data: itemsData } = useItems()

  const { mutateAsync: createRfqItem, isPending: isCreating } =
    useCreateRfqItem()
  const { mutateAsync: updateRfqItem, isPending: isUpdating } =
    useUpdateRfqItem()

  const isEdit = dialogData?.mode === 'edit' && !!dialogData
  const isPending = isCreating || isUpdating

  const items: ModelsItem[] = Array.isArray(itemsData?.data)
    ? (itemsData.data as ModelsItem[])
    : []

  const zModifiedSchema = zServicesCreateRfqItemDto.extend({
    item_id: z.string().min(1, { message: 'Item is required' }),

    item_description: z
      .string()
      .min(1, { message: 'Item description is required' }),

    line_number: z
      .string()
      .refine((val: string) => !Number.isNaN(parseInt(val, 10)), {
        message: 'Expected number, received a string',
      }),

    quantity: z
      .string()
      .refine((val: string) => !Number.isNaN(parseInt(val, 10)), {
        message: 'Expected number, received a string',
      }),

    target_unit_price: z
      .string()
      .refine((val: string) => !Number.isNaN(parseInt(val, 10)), {
        message: 'Expected number, received a string',
      }),

    max_budget_price: z
      .string()
      .refine((val: string) => !Number.isNaN(parseInt(val, 10)), {
        message: 'Expected number, received a string',
      }),
  })

  // Get RFQ item data
  const getRfqItemData = (): z.infer<typeof zModifiedSchema> => {
    if (!isEdit || !dialogData?.item) {
      return {
        item_id: '',
        quantity: '',
        item_description: '',
        target_unit_price: '',
        unit_of_measure: 'kg',
        max_budget_price: '',
        line_number: '1',
      }
    }
    return {
      item_id: dialogData.item.item_id,
      quantity: dialogData.item.quantity?.toString() ?? '1',
      unit_of_measure: dialogData.item.unit_of_measure ?? 'kg',
      item_description: dialogData.item.item_description,
      target_unit_price: dialogData.item.target_unit_price?.toString() ?? '',
      max_budget_price: dialogData.item.max_budget_price?.toString() ?? '',
      line_number: dialogData.item.line_number?.toString() ?? '1',
    }
  }

  const form = useForm<z.infer<typeof zModifiedSchema>>({
    resolver: zodResolver(zModifiedSchema),
    defaultValues: getRfqItemData(),
  })

  // Update form values when RFQ item data changes (for edit mode)
  useEffect(() => {
    if (isEdit && dialogData?.item) {
      const rfqItemData = getRfqItemData()
      form.reset(rfqItemData)
    }
  }, [isEdit, dialogData, form])

  // Submit form data
  const onSubmit = async (data: z.infer<typeof zModifiedSchema>) => {
    form.reset()
    closeDialog()

    const payload = {
      ...data,
      max_budget_price: Number(data.max_budget_price),
      target_unit_price: Number(data.target_unit_price),
      quantity: Number(data.quantity),
      line_number: Number(data.line_number),
    }

    if (isEdit && dialogData?.item?.id) {
      await updateRfqItem({
        path: {
          item_id: dialogData.item.id,
        },
        body: payload,
      })
    } else {
      await createRfqItem({
        path: {
          id: rfqId || '',
        },
        body: payload,
      })
    }
  }

  const handleCancel = () => {
    form.reset()
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }
  }

  return (
    <>
      <DialogContent className='flex max-h-[90vh] flex-col overflow-hidden sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-xl'>
            <Edit className='h-5 w-5' />
            {isEdit ? 'Edit RFQ Item' : 'Add New RFQ Item'}
          </DialogTitle>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-1'>
          <Form {...form}>
            <form id='rfq-items-form' onSubmit={form.handleSubmit(onSubmit)}>
              <div className='grid grid-cols-1 gap-4 py-4 lg:grid-cols-2'>
                <FormField
                  control={form.control}
                  name='item_id'
                  render={({ field }) => (
                    <FormItem className='lg:col-span-2'>
                      <FormLabel>Item</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || undefined}
                        disabled={isPending}
                      >
                        <FormControl className='w-full'>
                          <SelectTrigger>
                            <SelectValue placeholder='Select item' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {items.map((item) => (
                            <SelectItem key={item.id} value={item.id!}>
                              {item.name} ({item.sku})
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
                  name='line_number'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Line Number</FormLabel>
                      <FormControl>
                        <Input
                          type='number'
                          placeholder='1'
                          value={field.value ?? ''}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value ? parseInt(e.target.value) : 1
                            )
                          }
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='quantity'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          placeholder='100'
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
                <FormField
                  control={form.control}
                  name='target_unit_price'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Target Unit Price
                        <span className='text-muted-foreground ml-1 text-xs'>
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          step='0.01'
                          placeholder='0.00'
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='max_budget_price'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Max Budget Price
                        <span className='text-muted-foreground ml-1 text-xs'>
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          step='0.01'
                          placeholder='0.00'
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className='space-y-4 pt-4'>
                <FormField
                  control={form.control}
                  name='item_description'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Specific requirements for this item...'
                          rows={3}
                          {...field}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </form>
          </Form>
        </div>
        <DialogFooter className='gap-2'>
          <Button
            type='button'
            variant='outline'
            onClick={handleCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type='submit' form='rfq-items-form' disabled={isPending}>
            {isPending
              ? isEdit
                ? 'Updating...'
                : 'Adding...'
              : isEdit
                ? 'Update Item'
                : 'Add Item'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
