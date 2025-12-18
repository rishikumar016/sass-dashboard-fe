'use client'

import { ReactNode } from 'react'
import { useFieldArray, UseFormReturn } from 'react-hook-form'
import { useApi } from '@/api'
import { ModelsItem, ModelsLocation, ModelsVendor } from 'client'
import { Plus, Trash2 } from 'lucide-react'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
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

import { PoFormValues } from './po-form'

type SectionProps = {
  form: UseFormReturn<PoFormValues>
}

// ACCORDION WRAPPER
export function PoFormAccordion({
  children,
  defaultValue,
}: {
  children: ReactNode
  defaultValue?: string[]
}) {
  return (
    <Accordion type='multiple' defaultValue={defaultValue} className='w-full'>
      {children}
    </Accordion>
  )
}

// STEP 1: BASIC INFORMATION
export function BasicInformationSection({ form }: SectionProps) {
  const { useGetAllVendors, useLocations } = useApi()
  const { data: vendorsData, isLoading: vendorsLoading } = useGetAllVendors()
  const { data: locationsData, isLoading: locationsLoading } = useLocations()

  const vendors: ModelsVendor[] = Array.isArray(vendorsData?.data)
    ? (vendorsData.data as ModelsVendor[])
    : []
  const locations: ModelsLocation[] = Array.isArray(locationsData?.data)
    ? (locationsData.data as ModelsLocation[])
    : []

  return (
    <AccordionItem value='basic-information'>
      <AccordionTrigger className='text-lg'>Basic Information</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
            <FormField
              control={form.control}
              name='vendor_id'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vendor</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? undefined}
                    disabled={vendorsLoading}
                  >
                    <FormControl className='w-full'>
                      <SelectTrigger>
                        <SelectValue placeholder='Select vendor' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {vendors.map((vendor) => (
                        <SelectItem key={vendor.id} value={vendor.id!}>
                          {vendor.name}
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
              name='po_date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>PO Date</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='delivery_date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delivery Date</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='delivery_location_id'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delivery Location</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? undefined}
                    disabled={locationsLoading}
                  >
                    <FormControl className='w-full'>
                      <SelectTrigger>
                        <SelectValue placeholder='Select location' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.id} value={location.id!}>
                          {location.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name='delivery_address'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Delivery Address
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Full delivery address...'
                    rows={2}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

// STEP 2: LINE ITEMS
export function LineItemsSection({ form }: SectionProps) {
  const { useItems } = useApi()
  const { data: itemsData, isLoading: itemsLoading } = useItems()
  const items: ModelsItem[] = Array.isArray(itemsData?.data)
    ? (itemsData.data as ModelsItem[])
    : []

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'lines',
  })

  const addLine = () => {
    append({
      item_id: '',
      ordered_quantity: 1,
      unit_price: 0,
      discount_percentage: 0,
      notes: '',
      requested_delivery_date: '',
      tax_rate: 0,
      vendor_item_code: '',
    })
  }

  return (
    <AccordionItem value='line-items'>
      <AccordionTrigger className='text-lg'>Line Items</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          {fields.length === 0 ? (
            <div className='text-muted-foreground flex flex-col items-center justify-center rounded-lg border border-dashed p-8'>
              <p className='mb-4 text-sm'>No items added yet</p>
              <Button type='button' onClick={addLine} size='sm'>
                <Plus className='mr-2 h-4 w-4' />
                Add First Item
              </Button>
              {'lines' in form.formState.errors &&
              form.formState.errors.lines &&
              typeof form.formState.errors.lines === 'object' &&
              'message' in form.formState.errors.lines ? (
                <div className='py-2 text-red-500'>
                  {String(form.formState.errors.lines.message)}
                </div>
              ) : null}
            </div>
          ) : (
            <>
              {fields.map((field, index) => (
                <Card key={field.id}>
                  <CardHeader>
                    <div className='flex items-center justify-between'>
                      <CardTitle className='text-base'>
                        Line {index + 1}
                      </CardTitle>
                      <Button
                        type='button'
                        variant='destructive'
                        size='icon'
                        onClick={() => remove(index)}
                      >
                        <Trash2 className='h-4 w-4' />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
                      <FormField
                        control={form.control}
                        name={`lines.${index}.item_id`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Item</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value ?? undefined}
                              disabled={itemsLoading}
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
                        name={`lines.${index}.ordered_quantity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantity</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='100'
                                value={field.value ?? ''}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value
                                      ? parseFloat(e.target.value)
                                      : 0
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`lines.${index}.unit_price`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit Price</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                step='0.01'
                                placeholder='0.00'
                                value={field.value ?? ''}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value
                                      ? parseFloat(e.target.value)
                                      : 0
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`lines.${index}.tax_rate`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Tax Rate (%)
                              <span className='text-muted-foreground ml-1 text-xs'>
                                (Opt)
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                step='0.01'
                                placeholder='18'
                                value={field.value ?? ''}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value
                                      ? parseFloat(e.target.value)
                                      : 0
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
                      <FormField
                        control={form.control}
                        name={`lines.${index}.discount_percentage`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Discount (%)
                              <span className='text-muted-foreground ml-1 text-xs'>
                                (Opt)
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                step='0.01'
                                placeholder='0'
                                value={field.value ?? ''}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value
                                      ? parseFloat(e.target.value)
                                      : 0
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`lines.${index}.vendor_item_code`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Vendor Item Code
                              <span className='text-muted-foreground ml-1 text-xs'>
                                (Opt)
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Input placeholder='Vendor SKU' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`lines.${index}.requested_delivery_date`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Requested Delivery
                              <span className='text-muted-foreground ml-1 text-xs'>
                                (Opt)
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Input type='date' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name={`lines.${index}.notes`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Notes
                            <span className='text-muted-foreground ml-1 text-xs'>
                              (Opt)
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder='Line item notes...'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ))}
              <Button
                type='button'
                variant='outline'
                onClick={addLine}
                className='w-full'
              >
                <Plus className='mr-2 h-4 w-4' />
                Add Another Item
              </Button>
            </>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

// STEP 3: TERMS & NOTES
export function TermsNotesSection({ form }: SectionProps) {
  return (
    <AccordionItem value='terms-notes'>
      <AccordionTrigger className='text-lg'>Terms & Notes</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
            <FormField
              control={form.control}
              name='payment_terms'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Payment Terms
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., Net 30, Net 60' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='delivery_terms'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Delivery Terms
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='e.g., FOB, CIF, EXW' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
            <FormField
              control={form.control}
              name='freight_charges'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Freight Charges
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      step='0.01'
                      placeholder='0'
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? parseFloat(e.target.value) : 0
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='other_charges'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Other Charges
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      step='0.01'
                      placeholder='0'
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? parseFloat(e.target.value) : 0
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name='terms_and_conditions'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Terms & Conditions
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Terms and conditions...'
                    rows={3}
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
                    placeholder='External notes (visible to vendor)...'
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
            name='internal_notes'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Internal Notes
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Internal notes (not visible to vendor)...'
                    rows={2}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}
