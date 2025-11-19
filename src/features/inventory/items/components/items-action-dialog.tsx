'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import {
  ServicesCreateItemRequest,
  ServicesUpdateItemRequest,
  ModelsItem,
  ModelsDimensions,
} from '@varaha-erp/typescript-sdk'
import {
  zServicesCreateItemRequest,
  zServicesUpdateItemRequest,
  zModelsItemType,
} from '@varaha-erp/typescript-sdk/zod.gen'
import { Package } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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

type ItemsActionDialogProps = {
  dialogId?: string
  dialogData?: {
    item?: ModelsItem
    mode?: 'add' | 'edit'
  }
}

export function ItemsActionDialog({
  dialogId,
  dialogData,
}: ItemsActionDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const currentRow = dialogData?.item
  const mode = dialogData?.mode || 'add'
  const isEdit = mode === 'edit' && !!currentRow
  const { useCreateItem, useUpdateItem, useCategories } = useApi()

  const { mutateAsync: createItem } = useCreateItem()
  const { mutateAsync: updateItem } = useUpdateItem()

  // Fetch categories from API
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories()

  // Get item data from ModelsItem type
  const getItemData = () => {
    if (!isEdit || !currentRow) {
      return {
        sku: '',
        name: '',
        description: '',
        item_type: 'RAW_MATERIAL' as z.infer<typeof zModelsItemType>,
        category_id: undefined,
        unit_of_measure: 'kg',
        unit_price: 0,
        currency: 'INR',
        weight: undefined,
        dimensions: undefined,
        reorder_point: 0,
        reorder_quantity: 0,
        lead_time_days: 0,
        safety_stock: 0,
        quality_grade: '',
        hsn_code: '',
        tax_rate: 0,
        is_batch_tracked: false,
        is_serial_tracked: false,
        notes: '',
        image_url: '',
        barcode: '',
      }
    }

    // currentRow is ModelsItem from the SDK
    return {
      sku: currentRow?.sku || '',
      name: currentRow?.name || '',
      description: currentRow?.description || '',
      item_type:
        (currentRow?.item_type as
          | 'RAW_MATERIAL'
          | 'COMPONENT'
          | 'FINISHED_PRODUCT') || 'RAW_MATERIAL',
      category_id: currentRow?.category_id || undefined,
      unit_of_measure: currentRow?.unit_of_measure || 'kg',
      unit_price: currentRow?.unit_price || 0,
      currency: currentRow?.currency || 'INR',
      weight: currentRow?.weight || undefined,
      dimensions: currentRow?.dimensions || undefined,
      reorder_point: currentRow?.reorder_point || 0,
      reorder_quantity: currentRow?.reorder_quantity || 0,
      lead_time_days: currentRow?.lead_time_days || 0,
      safety_stock: currentRow?.safety_stock || 0,
      quality_grade: currentRow?.quality_grade || '',
      hsn_code: currentRow?.hsn_code || '',
      tax_rate: currentRow?.tax_rate || 0,
      is_batch_tracked: currentRow?.is_batch_tracked ?? false,
      is_serial_tracked: currentRow?.is_serial_tracked ?? false,
      notes: currentRow?.notes || '',
      image_url: currentRow?.image_url || '',
      barcode: currentRow?.barcode || '',
    }
  }

  const form = useForm<ServicesCreateItemRequest | ServicesUpdateItemRequest>({
    resolver: zodResolver(
      isEdit ? zServicesUpdateItemRequest : zServicesCreateItemRequest
    ),
    defaultValues: getItemData(),
  })

  // Update form values when item data changes (for edit mode)
  useEffect(() => {
    if (isEdit && currentRow) {
      const itemData = getItemData()
      form.reset(itemData)
    }
  }, [isEdit, currentRow])

  const onSubmit = async (
    values: ServicesCreateItemRequest | ServicesUpdateItemRequest
  ) => {
    // Helper function to convert empty strings to undefined
    const cleanData = (data: any) => {
      const cleaned: any = {}
      for (const key in data) {
        if (data[key] === '' || data[key] === null) {
          cleaned[key] = undefined
        } else {
          cleaned[key] = data[key]
        }
      }
      return cleaned
    }

    // Close dialog immediately
    form.reset()
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }

    if (isEdit && currentRow) {
      // Update existing item (SKU cannot be changed)
      const { sku, ...updateData } = values as ServicesUpdateItemRequest
      const cleanedData = cleanData(updateData)

      await updateItem({
        path: {
          id: currentRow.id || '',
        },
        body: cleanedData,
      })
    } else {
      // Create new item
      const cleanedData = cleanData(values)

      await createItem({
        body: cleanedData as ServicesCreateItemRequest,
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
      <DialogContent className='flex max-h-[90vh] flex-col overflow-hidden sm:max-w-4xl'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-xl'>
            <Package className='h-5 w-5' />
            {isEdit ? 'Edit Item' : 'Add New Item'}
          </DialogTitle>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-1'>
          <Form {...form}>
            <form
              id='item-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-6'
            >
              {/* Basic Information Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Basic Information
                </h3>

                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={form.control}
                    name='sku'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>SKU Code</FormLabel>
                        <FormControl>
                          <Input
                            placeholder='RM-RESIN-001'
                            autoComplete='off'
                            disabled={isEdit}
                            className={cn(
                              isEdit && 'cursor-not-allowed opacity-60'
                            )}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='name'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Item Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder='Premium Casting Resin'
                            autoComplete='off'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name='description'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Two-part resin kit for high-gloss casts'
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={form.control}
                    name='item_type'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Item Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select item type' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='RAW_MATERIAL'>
                              Raw Material
                            </SelectItem>
                            <SelectItem value='COMPONENT'>Component</SelectItem>
                            <SelectItem value='FINISHED_PRODUCT'>
                              Finished Product
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='category_id'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={categoriesLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  categoriesLoading
                                    ? 'Loading categories...'
                                    : 'Select a category'
                                }
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categoriesData?.data?.map((category) => (
                              <SelectItem
                                key={category.id}
                                value={category.id || ''}
                              >
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Unit & Pricing Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Unit & Pricing
                </h3>

                <div className='grid grid-cols-3 gap-4'>
                  <FormField
                    control={form.control}
                    name='unit_of_measure'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit of Measure</FormLabel>
                        <FormControl>
                          <Input placeholder='kg' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='unit_price'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit Price</FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            step='0.01'
                            placeholder='42.75'
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value ? parseFloat(e.target.value) : 0
                              )
                            }
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='currency'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <FormControl>
                          <Input placeholder='INR' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Physical Attributes Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Physical Attributes
                </h3>

                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={form.control}
                    name='weight'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Weight (kg)
                          <span className='text-muted-foreground ml-1 text-xs'>
                            (Optional)
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            step='0.01'
                            placeholder='1.2'
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value
                                  ? parseFloat(e.target.value)
                                  : undefined
                              )
                            }
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className='space-y-2'>
                    <FormLabel>Dimensions (Optional)</FormLabel>
                    <div className='grid grid-cols-4 gap-2'>
                      <FormField
                        control={form.control}
                        name='dimensions.length'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className='text-xs'>Length</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='25'
                                {...field}
                                value={field.value || ''}
                                onChange={(e) => {
                                  const value = e.target.value
                                    ? parseFloat(e.target.value)
                                    : undefined
                                  const current =
                                    form.getValues('dimensions') || {}
                                  form.setValue('dimensions', {
                                    ...current,
                                    length: value,
                                  } as ModelsDimensions)
                                }}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='dimensions.width'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className='text-xs'>Width</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='18'
                                {...field}
                                value={field.value || ''}
                                onChange={(e) => {
                                  const value = e.target.value
                                    ? parseFloat(e.target.value)
                                    : undefined
                                  const current =
                                    form.getValues('dimensions') || {}
                                  form.setValue('dimensions', {
                                    ...current,
                                    width: value,
                                  } as ModelsDimensions)
                                }}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='dimensions.height'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className='text-xs'>Height</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='12'
                                {...field}
                                value={field.value || ''}
                                onChange={(e) => {
                                  const value = e.target.value
                                    ? parseFloat(e.target.value)
                                    : undefined
                                  const current =
                                    form.getValues('dimensions') || {}
                                  form.setValue('dimensions', {
                                    ...current,
                                    height: value,
                                  } as ModelsDimensions)
                                }}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='dimensions.unit'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className='text-xs'>Unit</FormLabel>
                            <FormControl>
                              <Input
                                placeholder='cm'
                                {...field}
                                value={field.value || ''}
                                onChange={(e) => {
                                  const current =
                                    form.getValues('dimensions') || {}
                                  form.setValue('dimensions', {
                                    ...current,
                                    unit: e.target.value || undefined,
                                  } as ModelsDimensions)
                                }}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Inventory Control Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Inventory Control
                </h3>

                <div className='grid grid-cols-4 gap-4'>
                  <FormField
                    control={form.control}
                    name='reorder_point'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reorder Point</FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            placeholder='60'
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value ? parseInt(e.target.value) : 0
                              )
                            }
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='reorder_quantity'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reorder Quantity</FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            placeholder='200'
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value ? parseInt(e.target.value) : 0
                              )
                            }
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='lead_time_days'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lead Time (Days)</FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            placeholder='5'
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value ? parseInt(e.target.value) : 0
                              )
                            }
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='safety_stock'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Safety Stock</FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            placeholder='30'
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value ? parseInt(e.target.value) : 0
                              )
                            }
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Quality & Compliance Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Quality & Compliance
                </h3>

                <div className='grid grid-cols-3 gap-4'>
                  <FormField
                    control={form.control}
                    name='quality_grade'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Quality Grade
                          <span className='text-muted-foreground ml-1 text-xs'>
                            (Optional)
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder='A' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='hsn_code'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          HSN Code
                          <span className='text-muted-foreground ml-1 text-xs'>
                            (Optional)
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder='3907' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='tax_rate'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tax Rate (%)</FormLabel>
                        <FormControl>
                          <Input
                            type='number'
                            step='0.01'
                            placeholder='18'
                            {...field}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value ? parseFloat(e.target.value) : 0
                              )
                            }
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Tracking & Additional Info Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Tracking & Additional Information
                </h3>

                <div className='grid grid-cols-2 gap-4'>
                  <div className='space-y-3'>
                    <FormLabel>Tracking Options</FormLabel>
                    <div className='space-y-2'>
                      <FormField
                        control={form.control}
                        name='is_batch_tracked'
                        render={({ field }) => (
                          <FormItem className='flex flex-row items-start space-y-0 space-x-3'>
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className='space-y-1 leading-none'>
                              <FormLabel>Batch Tracked</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='is_serial_tracked'
                        render={({ field }) => (
                          <FormItem className='flex flex-row items-start space-y-0 space-x-3'>
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className='space-y-1 leading-none'>
                              <FormLabel>Serial Tracked</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className='space-y-4'>
                    <FormField
                      control={form.control}
                      name='barcode'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Barcode
                            <span className='text-muted-foreground ml-1 text-xs'>
                              (Optional)
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Input placeholder='8900000001234' {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name='image_url'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Image URL
                            <span className='text-muted-foreground ml-1 text-xs'>
                              (Optional)
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              type='url'
                              placeholder='https://cdn.example.com/items/rm-resin-001.png'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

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
                          placeholder='Store at 22°C; supplier ResinLab'
                          rows={3}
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
          <Button type='submit' form='item-form'>
            {isEdit ? 'Update Item' : 'Create Item'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
