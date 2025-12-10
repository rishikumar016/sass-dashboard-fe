import { useEffect } from 'react'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsItem, ModelsMaterialRequestItem } from 'client'
import { zServicesCreateMaterialRequestItemDto } from 'client/zod.gen'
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

type MaterialRequestItemsFormDialogProps = {
  dialogId?: string
  dialogData?: {
    item?: ModelsMaterialRequestItem
    mode?: 'add' | 'edit'
  }
}

const route = getRouteApi(
  '/_authenticated/procurement/material-request/$id/items/'
)

export function MaterialRequestItemsFormDialog({
  dialogId,
  dialogData,
}: MaterialRequestItemsFormDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const { id: materialRequestId } = route.useParams()
  const {
    useItems,
    useCreateMaterialRequestItem,
    useUpdateMaterialRequestItem,
  } = useApi()
  const { data: itemsData } = useItems()
  const { mutateAsync: createMaterialRequestItem } =
    useCreateMaterialRequestItem()
  const { mutateAsync: updateMaterialRequestItem } =
    useUpdateMaterialRequestItem()

  const isEdit = dialogData?.mode === 'edit' && !!dialogData

  const items: ModelsItem[] = Array.isArray(itemsData?.data)
    ? (itemsData.data as ModelsItem[])
    : []

  const zModifiedSchema = zServicesCreateMaterialRequestItemDto.extend({
    item_id: z.string().min(1, { message: 'item is required' }),
    quantity_requested: z
      .string()
      .refine((val: string) => !Number.isNaN(parseInt(val, 10)), {
        message: 'Expected number, received a string',
      }),
  })

  // Get location data from ModelsLocation type
  const getMaterialRequestItemsData = (): z.infer<typeof zModifiedSchema> => {
    if (!isEdit || !dialogData) {
      return {
        item_id: '',
        quantity_requested: '1',
        justification: '',
        notes: '',
      }
    }
    return {
      item_id: dialogData?.item?.item_id || '',
      quantity_requested:
        dialogData?.item?.quantity_requested.toString() || '1',
      justification: dialogData?.item?.justification || '',
      notes: dialogData?.item?.notes || '',
    }
  }

  const form = useForm<z.infer<typeof zModifiedSchema>>({
    resolver: zodResolver(zModifiedSchema),
    defaultValues: getMaterialRequestItemsData(),
  })

  // Update form values when material request items data changes (for edit mode)
  useEffect(() => {
    if (isEdit && dialogData) {
      const materialRequestItemsData = getMaterialRequestItemsData()
      form.reset(materialRequestItemsData)
    }
  }, [isEdit, dialogData, form])

  const onSubmit = async (data: z.infer<typeof zModifiedSchema>) => {
    const payload: ModelsMaterialRequestItem = {
      item_id: data.item_id,
      quantity_requested: parseInt(data.quantity_requested, 10),
      justification: data.justification || undefined,
      notes: data.notes || undefined,
      material_request_id: materialRequestId || '',
    }

    if (isEdit) {
      await updateMaterialRequestItem({
        path: {
          id: materialRequestId || '',
          item_id: dialogData?.item?.id || '',
        },
        body: payload,
      })
    } else {
      await createMaterialRequestItem({
        path: {
          id: materialRequestId || '',
        },
        body: payload,
      })
    }

    form.reset()
    closeDialog()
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
            {isEdit
              ? 'Edit Material Request Item'
              : 'Add New Material Request Item'}
          </DialogTitle>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-1'>
          <Form {...form}>
            <form
              id='material-request-items-form'
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <div className='grid grid-cols-1 gap-4 py-4 lg:grid-cols-2'>
                <FormField
                  control={form.control}
                  name='item_id'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || undefined}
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
                  name='quantity_requested'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <Input
                          type='text'
                          placeholder='100'
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className='space-y-4'>
                <FormField
                  control={form.control}
                  name='justification'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Justification
                        <span className='text-muted-foreground ml-1 text-xs'>
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Explain why this item is needed...'
                          rows={2}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='notes'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Notes
                        <span className='text-muted-foreground ml-1 text-xs'>
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Additional notes...'
                          rows={2}
                          {...field}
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
          <Button type='button' variant='outline' onClick={handleCancel}>
            Cancel
          </Button>
          <Button type='submit' form='material-request-items-form'>
            {isEdit ? 'Update Item' : 'Add Item'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
