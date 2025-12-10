'use client'

import { ReactNode } from 'react'
import { useFieldArray, UseFormReturn } from 'react-hook-form'
import { useApi } from '@/api'
import { ModelsDepartment, ModelsItem } from 'client'
import { zModelsRfqPriority, zModelsRfqType } from 'client/zod.gen'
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

import { RfqFormValues } from './rfq-form'

type SectionProps = {
  form: UseFormReturn<RfqFormValues>
}

type BasicSectionProps = SectionProps & {
  isEdit?: boolean
}

export function BasicInformationSection({ form }: BasicSectionProps) {
  return (
    <AccordionItem value='basic-information'>
      <AccordionTrigger className='text-lg'>RFQ Details</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
            <FormField
              control={form.control}
              name='title'
              render={({ field }) => (
                <FormItem className='lg:col-span-2'>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='RFQ for Office Supplies Q1 2025'
                      autoComplete='off'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='type'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>RFQ Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? undefined}
                  >
                    <FormControl className='w-full'>
                      <SelectTrigger>
                        <SelectValue placeholder='Select type' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {zModelsRfqType.options.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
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
              name='priority'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? undefined}
                  >
                    <FormControl className='w-full'>
                      <SelectTrigger>
                        <SelectValue placeholder='Select priority' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {zModelsRfqPriority.options.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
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
            name='description'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Detailed description of the RFQ requirements...'
                    rows={3}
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

export function RfqItemsSection({ form }: SectionProps) {
  const { useItems } = useApi()
  const { data: itemsData, isLoading: itemsLoading } = useItems()
  const items: ModelsItem[] = Array.isArray(itemsData?.data)
    ? (itemsData.data as ModelsItem[])
    : []

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  })

  const addItem = () => {
    append({
      item_id: '',
      item_description: '',
      quantity: 1,
      unit_of_measure: 'kg',
      target_unit_price: 0,
      max_budget_price: 0,
      technical_specs: '',
      quality_requirements: '',
      delivery_schedule: '',
      notes: '',
      line_number: fields.length + 1,
    })
  }

  return (
    <AccordionItem value='items'>
      <AccordionTrigger className='text-lg'>RFQ Line Items</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          {fields.length === 0 ? (
            <div className='text-muted-foreground flex flex-col items-center justify-center rounded-lg border border-dashed p-8'>
              <p className='mb-4 text-sm'>No items added yet</p>
              <Button type='button' onClick={addItem} size='sm'>
                <Plus className='mr-2 h-4 w-4' />
                Add First Item
              </Button>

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
              {fields.map((field, index) => (
                <Card key={field.id}>
                  <CardHeader>
                    <div className='flex items-center justify-between'>
                      <CardTitle className='text-base'>
                        Line Item {index + 1}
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
                        name={`items.${index}.item_id`}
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
                        name={`items.${index}.quantity`}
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

                      {/* <FormField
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
                      /> */}

                      <FormField
                        control={form.control}
                        name={`items.${index}.target_unit_price`}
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
                        name={`items.${index}.max_budget_price`}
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
                    </div>

                    <FormField
                      control={form.control}
                      name={`items.${index}.item_description`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder='Description of the item to be purchased...'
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
                      name={`items.${index}.quality_requirements`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Quality Requirements
                            <span className='text-muted-foreground ml-1 text-xs'>
                              (Optional)
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder='Quality standards and requirements...'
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
                      name={`items.${index}.notes`}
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
                  </CardContent>
                </Card>
              ))}
              <Button
                type='button'
                variant='outline'
                onClick={addItem}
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

export function SchedulingSection({
  form,
  isEdit,
}: SectionProps & { isEdit?: boolean }) {
  const { useDepartments } = useApi()
  const { data: departmentsData, isLoading: departmentsLoading } =
    useDepartments()
  const departments: ModelsDepartment[] = Array.isArray(departmentsData?.data)
    ? (departmentsData.data as ModelsDepartment[])
    : []

  return (
    <AccordionItem value='scheduling'>
      <AccordionTrigger className='text-lg'>
        Scheduling Information
      </AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
            <FormField
              control={form.control}
              name='quotation_deadline'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quotation Deadline</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='required_delivery_date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Required Delivery Date</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='evaluation_deadline'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Evaluation Deadline
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='department_id'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Department
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? undefined}
                    disabled={departmentsLoading}
                  >
                    <FormControl className='w-full'>
                      <SelectTrigger>
                        <SelectValue placeholder='Select department' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {departments.map((department) => (
                        <SelectItem key={department.id} value={department.id!}>
                          {department.name}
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
      </AccordionContent>
    </AccordionItem>
  )
}

export function VendorTermsSection({ form }: SectionProps) {
  return (
    <AccordionItem value='vendor-terms'>
      <AccordionTrigger className='text-lg'>
        Vendor Terms & Conditions
      </AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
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
                    <Input
                      placeholder='e.g., FOB, CIF, EXW'
                      autoComplete='off'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                    <Input
                      placeholder='e.g., Net 30, Net 60'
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
            name='terms_and_conditions'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Terms and Conditions
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='General terms and conditions for vendors...'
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
            name='quality_standards'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Quality Standards
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Quality standards and certifications required...'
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
            name='packing_instructions'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Packing Instructions
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Special packing requirements...'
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
            name='vendor_instructions'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Vendor Instructions
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Instructions for vendors...'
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
            name='warranty_requirements'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Warranty Requirements
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Warranty and guarantee requirements...'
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

export function EvaluationSection({ form }: SectionProps) {
  return (
    <AccordionItem value='evaluation'>
      <AccordionTrigger className='text-lg'>
        Evaluation Criteria & Budget
      </AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
            <FormField
              control={form.control}
              name='evaluation_criteria.price_weight'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Price Weight (%)
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='40'
                      min='0'
                      max='100'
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
              name='evaluation_criteria.quality_weight'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Quality Weight (%)
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='30'
                      min='0'
                      max='100'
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
              name='evaluation_criteria.delivery_time_weight'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Delivery Time Weight (%)
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='20'
                      min='0'
                      max='100'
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
              name='evaluation_criteria.vendor_rating_weight'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Vendor Rating Weight (%)
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='10'
                      min='0'
                      max='100'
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

          <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
            <FormField
              control={form.control}
              name='estimated_budget'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Estimated Budget
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      step='0.01'
                      placeholder='0.00'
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
              name='cost_center'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Cost Center
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='CC-001' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='project_code'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Project Code
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='PROJ-2025-001' {...field} />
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

export function AdditionalDetailsSection({ form }: SectionProps) {
  return (
    <AccordionItem value='additional-details'>
      <AccordionTrigger className='text-lg'>Additional Notes</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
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
                    placeholder='Internal notes for processing team...'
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
            name='remarks'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Remarks
                  <span className='text-muted-foreground ml-1 text-xs'>
                    (Optional)
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Additional remarks...'
                    rows={3}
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

export function RfqFormAccordion({
  children,
  defaultValue,
}: {
  children: ReactNode
  defaultValue?: string | string[]
}) {
  return (
    <Accordion type='multiple' defaultValue={defaultValue as string[]}>
      {children}
    </Accordion>
  )
}
