'use client'

import { useEffect, useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import {
  ModelsCategory,
  ModelsItem,
  ModelsItemType,
  ServicesCreateItemRequest,
  ServicesUpdateItemRequest,
} from '@varaha-erp/typescript-sdk'
import {
  zServicesCreateItemRequest,
  zServicesUpdateItemRequest,
} from '@varaha-erp/typescript-sdk/zod.gen'
import { Form } from '@/components/ui/form'
import { StepConfig, StepperForm } from '@/components/stepper-form'
import {
  BasicInformationSection,
  InventoryControlSection,
  ItemFormAccordion,
  PhysicalAttributesSection,
  PricingAndTaxSection,
  QualityComplianceSection,
  TrackingInformationSection,
} from './sections'

type InventoryItemFormProps = {
  item?: ModelsItem
  mode?: 'add' | 'edit'
  onSuccess?: () => void
  allowStepNavigation?: boolean
}

// barcode?: string;
//     category_id?: string;
//     currency?: string;
//     description?: string;
//     dimensions?: ModelsDimensions;
//     hsn_code?: string;
//     image_url?: string;
//     is_batch_tracked?: boolean;
//     is_serial_tracked?: boolean;
//     item_type: ModelsItemType;
//     lead_time_days?: number;
//     name: string;
//     notes?: string;
//     quality_grade?: string;
//     reorder_point?: number;
//     reorder_quantity?: number;
//     safety_stock?: number;
//     sku: string;
//     tax_rate?: number;
//     unit_of_measure: string;
//     unit_price?: number;
//     weight?: number;

export type ItemFormValues =
  | ServicesCreateItemRequest
  | ServicesUpdateItemRequest

const defaultItemValues: ItemFormValues = {
  sku: '',
  name: '',
  description: '',
  item_type: 'RAW_MATERIAL',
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

function getItemFormDefaults(item?: ModelsItem) {
  if (!item) {
    return { ...defaultItemValues }
  }

  return {
    sku: item.sku || '',
    name: item.name || '',
    description: item.description || '',
    item_type: (item.item_type as ModelsItemType) || 'RAW_MATERIAL',
    category_id: item.category_id || undefined,
    unit_of_measure: item.unit_of_measure || 'kg',
    unit_price: item.unit_price || 0,
    currency: item.currency || 'INR',
    weight: item.weight || undefined,
    dimensions: item.dimensions || undefined,
    reorder_point: item.reorder_point || 0,
    reorder_quantity: item.reorder_quantity || 0,
    lead_time_days: item.lead_time_days || 0,
    safety_stock: item.safety_stock || 0,
    quality_grade: item.quality_grade || '',
    hsn_code: item.hsn_code || '',
    tax_rate: item.tax_rate || 0,
    is_batch_tracked: item.is_batch_tracked ?? false,
    is_serial_tracked: item.is_serial_tracked ?? false,
    notes: item.notes || '',
    image_url: item.image_url || '',
    barcode: item.barcode || '',
  }
}

// SKU SHOULD MATCH THIS PATTERN "RM-CLAY-001"
const SKU_PATTERN = /^[A-Z]{2,}-[A-Z]{2,}-\d{2,6}$/ 

// EXTENDED SCHEMA
const ExtendedServicesCreateItemRequest = zServicesCreateItemRequest.extend({
  sku: z
    .string()
    .min(8)
    .regex(SKU_PATTERN, 'SKU must match the pattern "RM-CLAY-001"'),
})

const ITEM_FORM_STEPS = (
  categories: ModelsCategory[],
  categoriesLoading: boolean,
  isEdit: boolean
): StepConfig<ItemFormValues>[] => [
  {
    id: 'identification',
    title: 'Identification',
    description: 'Basic information & pricing',
    fields: [
      'sku',
      'name',
      'description',
      'item_type',
      'category_id',
      'unit_of_measure',
      'unit_price',
      'currency',
      'tax_rate',
    ],
    content: (form) => (
      <ItemFormAccordion defaultValue={['basic-information', 'pricing-tax']}>
        <BasicInformationSection
          form={form}
          categories={categories}
          categoriesLoading={categoriesLoading}
          isEdit={isEdit}
        />
        <PricingAndTaxSection form={form} />
      </ItemFormAccordion>
    ),
  },
  {
    id: 'supply',
    title: 'Supply Chain',
    description: 'Physical specs & inventory',
    fields: [
      'weight',
      'dimensions.length',
      'dimensions.width',
      'dimensions.height',
      'dimensions.unit',
      'reorder_point',
      'reorder_quantity',
      'lead_time_days',
      'safety_stock',
    ],
    content: (form) => (
      <ItemFormAccordion
        defaultValue={['physical-attributes', 'inventory-control']}
      >
        <PhysicalAttributesSection form={form} />
        <InventoryControlSection form={form} />
      </ItemFormAccordion>
    ),
  },
  {
    id: 'compliance',
    title: 'Compliance',
    description: 'Quality & tracking',
    fields: [
      'quality_grade',
      'hsn_code',
      'is_batch_tracked',
      'is_serial_tracked',
      'barcode',
      'image_url',
      'notes',
    ],
    content: (form) => (
      <ItemFormAccordion
        defaultValue={['quality-compliance', 'tracking-information']}
      >
        <QualityComplianceSection form={form} />
        <TrackingInformationSection form={form} />
      </ItemFormAccordion>
    ),
  },
]

// function cleanData(data: ItemFormValues) {
//   const cleaned: Record<string, unknown> = {}
//   for (const key in data) {
//     const value = data[key as keyof ItemFormValues]
//     if (value === '' || value === null) {
//       cleaned[key] = undefined
//     } else {
//       cleaned[key] = value
//     }
//   }
//   return cleaned as ItemFormValues
// }

export function InventoryItemForm({
  item,
  mode = 'add',
  onSuccess,
  allowStepNavigation = true,
}: InventoryItemFormProps) {
  const isEdit = mode === 'edit' && !!item
  const { useCreateItem, useUpdateItem, useCategories } = useApi()
  const { mutateAsync: createItem, isPending: isCreating } = useCreateItem()
  const { mutateAsync: updateItem, isPending: isUpdating } = useUpdateItem()
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories()

  const categories: ModelsCategory[] = Array.isArray(categoriesData?.data)
    ? (categoriesData.data as ModelsCategory[])
    : []

  const defaultValues = useMemo(() => getItemFormDefaults(item), [item])

  const form = useForm<ItemFormValues>({
    resolver: zodResolver(
      isEdit ? zServicesUpdateItemRequest : ExtendedServicesCreateItemRequest
    ),
    defaultValues,
  })

  useEffect(() => {
    form.reset(defaultValues)
  }, [defaultValues, form])

  const steps = useMemo(
    () => ITEM_FORM_STEPS(categories, categoriesLoading, isEdit),
    [categories, categoriesLoading, isEdit]
  )

  const handleSubmit = async (values: ItemFormValues) => {
    console.log('values', values)

    if (isEdit && item?.id) {
      const { sku: _sku, ...updateData } =
        values as ServicesUpdateItemRequest & {
          sku?: string
        }
      await updateItem({
        path: {
          id: item.id,
        },
        body: updateData,
      })
    } else {
      await createItem({
        body: values as ServicesCreateItemRequest,
      })
    }

    form.reset(getItemFormDefaults(isEdit ? item : undefined))
    onSuccess?.()
  }

  const isSubmitting = form.formState.isSubmitting || isCreating || isUpdating

  return (
    <Form {...form}>
      <StepperForm
        form={form}
        steps={steps}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Update Item' : 'Create Item'}
        nextLabel='Continue'
        previousLabel='Back'
        allowStepNavigation={allowStepNavigation}
        isSubmitting={isSubmitting}
        initialCompletedSteps={
          isEdit ? steps.map((_, index) => index) : undefined
        }
      />
    </Form>
  )
}
