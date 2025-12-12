'use client'

import { useState } from 'react'
import { useFieldArray, UseFormReturn } from 'react-hook-form'
import { useApi } from '@/api'
import { Plus, Trash2 } from 'lucide-react'

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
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

import { QuotationFormValues } from './quotations-form'

type SectionProps = {
  form: UseFormReturn<QuotationFormValues>
}

export function BasicInformationSection({ form }: SectionProps) {
  const { useGetAllRfqs, useGetAllVendors } = useApi()

  const { data: rfqs } = useGetAllRfqs()
  const { data: vendors } = useGetAllVendors()

  return (
    <AccordionItem value='basic-information'>
      <AccordionTrigger className='text-lg'>Basic Information</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
            <FormField
              control={form.control}
              name='rfq_id'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    RFQ <span>*</span>
                  </FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select RFQ' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {rfqs?.data?.map((rfq) => (
                          <SelectItem key={rfq.id} value={rfq.id!}>
                            {rfq.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='vendor_id'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Vendor <span>*</span>
                  </FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select Vendor' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vendors?.data?.map((vendor) => (
                          <SelectItem key={vendor.id} value={vendor.id!}>
                            {vendor.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='submitted_by'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Submitted By</FormLabel>
                  <FormControl>
                    <Input placeholder='Name' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='submitter_email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Submitter Email</FormLabel>
                  <FormControl>
                    <Input placeholder='email@example.com' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='submitter_phone'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Submitter Phone</FormLabel>
                  <FormControl>
                    <Input placeholder='+1234567890' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='valid_from'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valid From</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='valid_until'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valid Until</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

export function ItemsSection({ form }: SectionProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  })

  const [selectedRfqItem, setSelectedRfqItem] = useState<string>('')

  const { useGetRfqById } = useApi()
  const rfqId = form.watch('rfq_id')
  const { data: rfqData } = useGetRfqById(rfqId || '')

  const UNIT_OF_MEASURE_OPTIONS = [
    { value: 'kg', label: 'Kilogram (kg)' },
    { value: 'g', label: 'Gram (g)' },
    { value: 'mg', label: 'Milligram (mg)' },
    { value: 'lb', label: 'Pound (lb)' },
    { value: 'oz', label: 'Ounce (oz)' },
    { value: 'l', label: 'Litre (L)' },
    { value: 'ml', label: 'Millilitre (mL)' },
    { value: 'pcs', label: 'Pieces (pcs)' },
    { value: 'unit', label: 'Unit' },
  ]

  const rfqItems = (rfqData?.data?.items || []) as any[]
  const addedRfqItemIds = fields
    .map((_, index) => {
      const item = form.getValues(`items.${index}` as any)
      return item?.rfq_item_id
    })
    .filter(Boolean)

  const addItem = () => {
    append({
      item_description: '',
      quoted_quantity: 1,
      unit_of_measure: 'kg',
      unit_price: 0,
      discount_percent: 0,
      tax_percent: 0,
    })
  }

  const addFromRfq = (rfqItem: any) => {
    append({
      rfq_item_id: rfqItem.id,
      item_id: rfqItem.item_id || undefined,
      item_description: rfqItem.item_description || rfqItem.item?.name || '',
      quoted_quantity: rfqItem.quantity || 1,
      unit_of_measure: rfqItem.unit_of_measure || 'kg',
      unit_price: rfqItem.target_unit_price
        ? parseFloat(rfqItem.target_unit_price)
        : 0,
      discount_percent: 0,
      tax_percent: 0,
      technical_specs: rfqItem.technical_specs || '',
    })
    // Reset select after adding
    setSelectedRfqItem('')
  }

  const availableRfqItems = rfqItems.filter(
    (item: any) => !addedRfqItemIds.includes(item.id)
  )

  return (
    <AccordionItem value='items'>
      <AccordionTrigger className='text-lg'>Items</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          {/* Action Buttons */}
          <div className='flex flex-wrap items-center gap-2 border-b pb-4'>
            {rfqId && availableRfqItems.length > 0 ? (
              <Select
                value={selectedRfqItem}
                onValueChange={(value) => {
                  setSelectedRfqItem(value)
                  const selectedItem = rfqItems.find(
                    (item: any) => item.id === value
                  )
                  if (selectedItem) {
                    addFromRfq(selectedItem)
                  }
                }}
              >
                <SelectTrigger className='w-[220px]'>
                  <SelectValue placeholder='Add from RFQ' />
                </SelectTrigger>
                <SelectContent>
                  {availableRfqItems.map((item: any) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.item?.name || item.item_description} (
                      {item.quantity} {item.unit_of_measure})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : rfqId && availableRfqItems.length === 0 ? (
              <Button
                type='button'
                variant='outline'
                disabled
                className='w-[220px]'
              >
                All RFQ items added
              </Button>
            ) : null}
            <Button type='button' variant='outline' onClick={addItem}>
              <Plus className='mr-2 h-4 w-4' /> Add Custom Item
            </Button>
          </div>

          {fields.length === 0 ? (
            <div className='text-muted-foreground flex flex-col items-center justify-center rounded-lg border border-dashed p-8'>
              <p className='mb-4 text-sm'>
                {rfqId
                  ? 'No items added yet. Select from RFQ or add custom item.'
                  : 'Please select an RFQ first, then add items.'}
              </p>
              {!rfqId && (
                <p className='text-muted-foreground mb-4 text-xs'>
                  Select an RFQ in Basic Information to add items from it.
                </p>
              )}
              {'items' in form.formState.errors &&
              form.formState.errors.items &&
              typeof form.formState.errors.items === 'object' &&
              'message' in form.formState.errors.items ? (
                <div className='py-2 text-red-500'>
                  {String(form.formState.errors.items.message)}
                </div>
              ) : null}
            </div>
          ) : (
            <>
              {fields.map((field, index) => {
                const rfqItemId = form.watch(`items.${index}.rfq_item_id`)
                const linkedRfqItem = rfqItems.find(
                  (item: any) => item.id === rfqItemId
                )

                return (
                  <Card key={field.id}>
                    <CardHeader>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-2'>
                          <CardTitle className='text-base'>
                            Item {index + 1}
                          </CardTitle>
                          {rfqItemId && (
                            <span className='rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-600 dark:text-blue-400'>
                              From RFQ
                            </span>
                          )}
                          {!rfqItemId && (
                            <span className='rounded-full bg-slate-500/10 px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-400'>
                              Custom
                            </span>
                          )}
                        </div>
                        <Button
                          type='button'
                          variant='destructive'
                          size='icon'
                          onClick={() => remove(index)}
                        >
                          <Trash2 className='h-4 w-4' />
                        </Button>
                      </div>
                      {linkedRfqItem && (
                        <div className='bg-muted mt-2 rounded-md p-2 text-sm'>
                          <p className='font-medium'>
                            RFQ Item:{' '}
                            {linkedRfqItem.item?.name ||
                              linkedRfqItem.item_description}
                          </p>
                          <p className='text-muted-foreground text-xs'>
                            Required: {linkedRfqItem.quantity}{' '}
                            {linkedRfqItem.unit_of_measure} | Target Price:{' '}
                            {linkedRfqItem.target_unit_price
                              ? `₹${parseFloat(linkedRfqItem.target_unit_price).toFixed(2)}`
                              : 'N/A'}
                          </p>
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className='grid gap-4'>
                      {/* Hidden rfq_item_id field */}
                      <FormField
                        control={form.control}
                        name={`items.${index}.rfq_item_id`}
                        render={({ field }) => (
                          <FormItem className='hidden'>
                            <FormControl>
                              <Input type='hidden' {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <div className='grid grid-cols-3 gap-4'>
                        <FormField
                          control={form.control}
                          name={`items.${index}.quoted_quantity`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Quoted Quantity{' '}
                                <span className='text-red-500'>*</span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type='number'
                                  step='0.001'
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) =>
                                    field.onChange(
                                      parseFloat(e.target.value) || 0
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
                          name={`items.${index}.unit_of_measure`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Unit of Measure</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                value={field.value ?? undefined}
                              >
                                <FormControl className='w-full'>
                                  <SelectTrigger>
                                    <SelectValue placeholder='Select unit' />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {UNIT_OF_MEASURE_OPTIONS.map((option) => (
                                    <SelectItem
                                      key={option.value}
                                      value={option.value}
                                    >
                                      {option.label}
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
                          name={`items.${index}.unit_price`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Unit Price{' '}
                                <span className='text-red-500'>*</span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type='number'
                                  step='0.01'
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) =>
                                    field.onChange(
                                      parseFloat(e.target.value) || 0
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
                          name={`items.${index}.discount_percent`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Discount %</FormLabel>
                              <FormControl>
                                <Input
                                  type='number'
                                  step='0.01'
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) =>
                                    field.onChange(
                                      parseFloat(e.target.value) || 0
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
                          name={`items.${index}.tax_percent`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tax %</FormLabel>
                              <FormControl>
                                <Input
                                  type='number'
                                  step='0.01'
                                  {...field}
                                  value={field.value || ''}
                                  onChange={(e) =>
                                    field.onChange(
                                      parseFloat(e.target.value) || 0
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
                        name={`items.${index}.item_description`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Description{' '}
                              <span className='text-red-500'>*</span>
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder='Description of the item to be purchased...'
                                {...field}
                                value={field.value || ''}
                                rows={2}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`items.${index}.technical_specs`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Technical Specs</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder='Technical specifications...'
                                {...field}
                                value={field.value || ''}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                )
              })}
            </>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

export function TermsSection({ form }: SectionProps) {
  return (
    <AccordionItem value='terms'>
      <AccordionTrigger className='text-lg'>
        Terms & Conditions
      </AccordionTrigger>
      <AccordionContent>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          <FormField
            control={form.control}
            name='payment_terms'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Terms</FormLabel>
                <FormControl>
                  <Input
                    placeholder='NET_30'
                    {...field}
                    value={field.value ?? ''}
                  />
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
                <FormLabel>Delivery Terms</FormLabel>
                <FormControl>
                  <Input
                    placeholder='FOB Mumbai'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='delivery_lead_time'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Lead Time (Days)</FormLabel>
                <FormControl>
                  <Input
                    type='number'
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(parseFloat(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='warranty_period'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Warranty (Months)</FormLabel>
                <FormControl>
                  <Input
                    type='number'
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(parseFloat(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='quality_certificates'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quality Certificates</FormLabel>
                <FormControl>
                  <Input
                    placeholder='ISO 9001...'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='compliance_documents'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Compliance Documents</FormLabel>
                <FormControl>
                  <Input
                    placeholder='RoHS, REACH...'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='partial_delivery'
            render={({ field }) => (
              <FormItem className='my-4 flex flex-row items-start pt-4'>
                <FormControl>
                  <Checkbox
                    checked={field.value ?? false}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className='space-y-1 leading-none'>
                  <FormLabel>Partial Delivery</FormLabel>
                </div>
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name='warranty_terms'
          render={({ field }) => (
            <FormItem className='my-4'>
              <FormLabel>Warranty Terms</FormLabel>
              <FormControl>
                <Textarea
                  placeholder='Standard OEM warranty...'
                  {...field}
                  value={field.value ?? ''}
                  rows={2}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </AccordionContent>
    </AccordionItem>
  )
}

export function FinancialsSection({ form }: SectionProps) {
  return (
    <AccordionItem value='financials'>
      <AccordionTrigger className='text-lg'>Financials</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
            {/* <FormField
              control={form.control}
              name='currency'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value ?? undefined}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select currency' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='INR'>INR</SelectItem>
                      <SelectItem value='USD'>USD</SelectItem>
                      <SelectItem value='EUR'>EUR</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            /> */}
            <FormField
              control={form.control}
              name='tax_amount'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tax Amount</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(parseFloat(e.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='packing_charges'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Packing Charges</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(parseFloat(e.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='freight_charges'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Freight Charges</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(parseFloat(e.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='insurance_charges'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Insurance Charges</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(parseFloat(e.target.value))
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
                  <FormLabel>Other Charges</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(parseFloat(e.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}
