'use client'

import { ReactNode } from 'react'
import { useFieldArray, UseFormReturn } from 'react-hook-form'
import { useApi } from '@/api'
import { ModelsDepartment, ModelsItem } from 'client'
import { Plus, Trash2 } from 'lucide-react'

import {
  Accordion,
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

import { MaterialRequestFormValues } from './material-request-form'

type SectionProps = {
  form: UseFormReturn<MaterialRequestFormValues>
}

type BasicSectionProps = SectionProps & {
  isEdit?: boolean
}

const PRIORITY_OPTIONS = [
  { value: 'CRITICAL', label: 'Critical' },
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
]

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

const TYPE_OPTIONS = [
  { value: 'PRODUCTION', label: 'Production' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'CONSUMPTION', label: 'Consumption' },
  { value: 'PROJECT', label: 'Project' },
  { value: 'STOCK_REPLENISHMENT', label: 'Stock Replenishment' },
]

export function BasicInformationSection({ form }: BasicSectionProps) {
  return (
    <AccordionItem value='basic-information'>
      <AccordionTrigger className='text-lg'>Request Details</AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
            <FormField
              control={form.control}
              name='title'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Production Materials for Order #1234'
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
                  <FormLabel>Request Type</FormLabel>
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
                      {TYPE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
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
                      {PRIORITY_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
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
              name='is_urgent'
              render={({ field }) => (
                <FormItem className='mt-8 flex flex-row items-start space-y-0 space-x-3'>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className='space-y-1 leading-none'>
                    <FormLabel>Mark as Urgent</FormLabel>
                  </div>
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
                    placeholder='Detailed description of the material request...'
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

export function MaterialRequestItemsSection({ form }: SectionProps) {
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
      quantity_requested: 1,
      unit_of_measure: 'kg',
      estimated_cost: null,
      purpose: '',
      justification: '',
      notes: '',
      preferred_vendor_id: null,
    })
  }

  return (
    <AccordionItem value='items'>
      <AccordionTrigger className='text-lg'>Material Items</AccordionTrigger>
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
                        Item {index + 1}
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
                        name={`items.${index}.quantity_requested`}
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

                      {/* <FormField
                        control={form.control}
                        name={`items.${index}.estimated_cost`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Estimated Cost
                              <span className='text-muted-foreground ml-1 text-xs'>
                                (Optional)
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                step='0.01'
                                placeholder='1000.00'
                                value={
                                  field.value === null
                                    ? ''
                                    : (field.value ?? '')
                                }
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value
                                      ? parseFloat(e.target.value)
                                      : null
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      /> */}
                    </div>

                    <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
                      {/* <FormField
                        control={form.control}
                        name={`items.${index}.purpose`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Purpose
                              <span className='text-muted-foreground ml-1 text-xs'>
                                (Optional)
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder='For production batch #456'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      /> */}

                      {/* <FormField
                        control={form.control}
                        name={`items.${index}.preferred_vendor_id`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Preferred Vendor ID
                              <span className='text-muted-foreground ml-1 text-xs'>
                                (Optional)
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder='vendor-uuid-here'
                                value={
                                  field.value === null
                                    ? ''
                                    : (field.value ?? '')
                                }
                                onChange={(e) =>
                                  field.onChange(e.target.value || null)
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      /> */}
                    </div>

                    <FormField
                      control={form.control}
                      name={`items.${index}.justification`}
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
            {/* <FormField
              control={form.control}
              name='requested_date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Requested Date
                  </FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            /> */}

            <FormField
              control={form.control}
              name='required_by_date'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Required By Date</FormLabel>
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
                <FormItem className={isEdit ? 'hidden' : ''}>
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

            <FormField
              control={form.control}
              name='work_order_id'
              render={({ field }) => (
                <FormItem className={isEdit ? 'hidden' : ''}>
                  <FormLabel>
                    Work Order ID
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder='work-order-uuid-here'
                      autoComplete='off'
                      {...field}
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

export function AdditionalDetailsSection({ form }: SectionProps) {
  return (
    <AccordionItem value='additional-details'>
      <AccordionTrigger className='text-lg'>
        Budget &amp; Additional Information
      </AccordionTrigger>
      <AccordionContent>
        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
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
              name='budget_reference'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Budget Reference
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Optional)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='BUDGET-2024-Q1' {...field} />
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
                    <Input placeholder='PROJ-2024-001' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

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

export function MaterialRequestFormAccordion({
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
