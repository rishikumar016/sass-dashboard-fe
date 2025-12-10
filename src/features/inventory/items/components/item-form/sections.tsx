import { ReactNode } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { ModelsCategory, ModelsDimensions } from 'client'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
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

import { ItemFormValues } from './inventory-item-form'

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

const DIMENSIONS_OPTIONS = [
  { value: 'cm', label: 'Centimetre (cm)' },
  { value: 'm', label: 'Metre (m)' },
  { value: 'in', label: 'Inch (in)' },
  { value: 'ft', label: 'Foot (ft)' },
  { value: 'yd', label: 'Yard (yd)' },
  { value: 'mm', label: 'Millimetre (mm)' },
]

type SectionProps = {
  form: UseFormReturn<ItemFormValues>
}

type BasicSectionProps = SectionProps & {
  categories?: ModelsCategory[]
  categoriesLoading?: boolean
  isEdit?: boolean
}

export function BasicInformationSection({
  form,
  categories,
  categoriesLoading,
  isEdit,
}: BasicSectionProps) {
  return (
    <AccordionItem value='basic-information'>
      <AccordionTrigger className='text-lg'>
        Identification &amp; Classification
      </AccordionTrigger>
      <AccordionContent>
        <div className='grid grid-cols-1 gap-4 py-4 lg:grid-cols-2'>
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
                    className={
                      isEdit ? 'cursor-not-allowed opacity-60' : undefined
                    }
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

        <div className='grid grid-cols-1 gap-4 py-4 lg:grid-cols-2'>
          <FormField
            control={form.control}
            name='item_type'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Item Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder='Select item type' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value='RAW_MATERIAL'>Raw Material</SelectItem>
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
                  value={field.value ?? undefined}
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
                    {categories?.map((category) => (
                      <SelectItem key={category.id} value={category.id || ''}>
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
      </AccordionContent>
    </AccordionItem>
  )
}

export function PricingAndTaxSection({ form }: SectionProps) {
  return (
    <AccordionItem value='pricing-tax'>
      <AccordionTrigger className='text-lg'>Pricing &amp; Tax</AccordionTrigger>
      <AccordionContent>
        <div className='grid grid-cols-1 gap-4 py-4 lg:grid-cols-3'>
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
      </AccordionContent>
    </AccordionItem>
  )
}

export function PhysicalAttributesSection({ form }: SectionProps) {
  return (
    <AccordionItem value='physical-attributes'>
      <AccordionTrigger className='text-lg'>
        Physical Specifications
      </AccordionTrigger>
      <AccordionContent>
        <div className='grid grid-cols-1 gap-4 py-4 lg:grid-cols-4'>
          <FormField
            control={form.control}
            name='unit_of_measure'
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
            name='weight'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weight</FormLabel>
                <FormControl>
                  <Input
                    type='number'
                    step='0.01'
                    placeholder='1.2'
                    value={field.value ?? ''}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? parseFloat(e.target.value) : undefined
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* <div className='space-y-2'> */}
          {/* <FormLabel>Dimensions (Optional)</FormLabel> */}
          {/* <div className='grid grid-cols-2 gap-4 py-4 md:grid-cols-4'> */}
          {(
            [
              'dimensions.length',
              'dimensions.width',
              'dimensions.height',
            ] as const
          ).map((dimensionField) => {
            const dimensionKey = dimensionField.split(
              '.'
            )[1] as keyof ModelsDimensions

            return (
              <FormField
                key={dimensionField}
                control={form.control}
                name={dimensionField}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-xs capitalize'>
                      {dimensionKey}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        placeholder='0'
                        value={field.value ?? ''}
                        onChange={(e) => {
                          const value = e.target.value
                            ? parseFloat(e.target.value)
                            : undefined
                          const current = form.getValues('dimensions') || {}
                          form.setValue('dimensions', {
                            ...current,
                            [dimensionKey]: value,
                          } as ModelsDimensions)
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            )
          })}
          <FormField
            control={form.control}
            name='dimensions.unit'
            render={({ field }) => (
              <FormItem>
                <FormLabel className='text-xs'>Unit</FormLabel>
                <FormControl>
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
                      {DIMENSIONS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            )}
          />
          {/* </div> */}
        </div>
        {/* </div> */}
      </AccordionContent>
    </AccordionItem>
  )
}

export function InventoryControlSection({ form }: SectionProps) {
  return (
    <AccordionItem value='inventory-control'>
      <AccordionTrigger className='text-lg'>Inventory Control</AccordionTrigger>
      <AccordionContent>
        <div className='grid grid-cols-1 gap-4 py-4 md:grid-cols-2 lg:grid-cols-4'>
          {(
            [
              {
                name: 'reorder_point',
                label: 'Reorder Point',
                placeholder: '60',
              },
              {
                name: 'reorder_quantity',
                label: 'Reorder Quantity',
                placeholder: '200',
              },
              {
                name: 'lead_time_days',
                label: 'Lead Time (Days)',
                placeholder: '5',
              },
              {
                name: 'safety_stock',
                label: 'Safety Stock',
                placeholder: '30',
              },
            ] as const
          ).map((fieldConfig) => (
            <FormField
              key={fieldConfig.name}
              control={form.control}
              name={fieldConfig.name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{fieldConfig.label}</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder={fieldConfig.placeholder}
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? parseInt(e.target.value) : 0
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

export function QualityComplianceSection({ form }: SectionProps) {
  return (
    <AccordionItem value='quality-compliance'>
      <AccordionTrigger className='text-lg'>
        Quality &amp; Compliance
      </AccordionTrigger>
      <AccordionContent>
        <div className='grid grid-cols-1 gap-4 py-4 lg:grid-cols-3'>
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
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

export function TrackingInformationSection({ form }: SectionProps) {
  return (
    <AccordionItem value='tracking-information'>
      <AccordionTrigger className='text-lg'>
        Tracking &amp; Additional Information
      </AccordionTrigger>
      <AccordionContent>
        <div className='grid grid-cols-1 gap-6 py-4 lg:grid-cols-2'>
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
                    <div className='leading-none'>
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
                    <div className='leading-none'>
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
      </AccordionContent>
    </AccordionItem>
  )
}

export function ItemFormAccordion({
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
