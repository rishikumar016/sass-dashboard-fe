'use client'

import { useEffect, useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import {
  ModelsPurchaseOrder,
  ServicesCreatePurchaseOrderDto,
} from 'client/types.gen'
import {
  zServicesCreatePurchaseOrderDto,
  zServicesCreatePurchaseOrderLineDto,
  zServicesUpdatePurchaseOrderDto,
} from 'client/zod.gen'

import { formatDateForApi, formatDateForInput } from '@/lib/utils'
import { Form } from '@/components/ui/form'
import { StepConfig, StepperForm } from '@/components/stepper-form'

import {
  BasicInformationSection,
  LineItemsSection,
  PoFormAccordion,
  TermsNotesSection,
} from './sections'

// Accept both numbers and numeric strings for charges, but work with numbers in the form
const zCreatePoSchema = zServicesCreatePurchaseOrderDto.extend({
  vendor_id: z.string().min(1, { message: 'Vendor is required' }),
  po_date: z.string().min(1, { message: 'PO Date is required' }),
  delivery_date: z.string().min(1, { message: 'Delivery Date is required' }),
  freight_charges: z.coerce.number().optional().default(0),
  other_charges: z.coerce.number().optional().default(0),
  delivery_location_id: z
    .string()
    .min(1, { message: 'Delivery Location is required' }),
  currency: z.string().min(1, { message: 'Currency is required' }),
  lines: z
    .array(zServicesCreatePurchaseOrderLineDto)
    .min(1, { message: 'At least one line item is required' }),
})

const zUpdatePoSchema = zServicesUpdatePurchaseOrderDto.extend({
  freight_charges: z.coerce.number().optional().default(0),
  other_charges: z.coerce.number().optional().default(0),
})

export type PoFormValues =
  | z.infer<typeof zCreatePoSchema>
  | z.infer<typeof zUpdatePoSchema>

const defaultPoValues: PoFormValues = {
  vendor_id: '',
  po_date: new Date().toISOString().split('T')[0],
  delivery_date: new Date(new Date().setDate(new Date().getDate() + 14))
    .toISOString()
    .split('T')[0],
  delivery_location_id: '',
  currency: 'INR',
  delivery_address: '',
  freight_charges: 0,
  other_charges: 0,
  lines: [],
}

function getPoFormDefaults(po?: ModelsPurchaseOrder): PoFormValues {
  if (!po) return { ...defaultPoValues }

  return {
    ...po,

    po_date: formatDateForInput(po.po_date),
    delivery_date:
      formatDateForInput(po.delivery_date) || defaultPoValues.delivery_date,
    delivery_location_id: po.delivery_location_id || '',
    // Backend may send these as strings like "0" – coerce to numbers for the form
    freight_charges: Number((po as any).freight_charges ?? 0),
    other_charges: Number((po as any).other_charges ?? 0),
  }
}

// 3 STEPS FOR THE PO FORM
const PO_FORM_STEPS = (isEdit: boolean): StepConfig<PoFormValues>[] => {
  const steps: StepConfig<PoFormValues>[] = [
    {
      id: 'basic-info',
      title: 'Basic Information',
      description: 'Vendor & delivery details',
      fields: [
        'vendor_id',
        'po_date',
        'delivery_date',
        'delivery_location_id',
        'delivery_address',
      ],
      content: (form) => (
        <PoFormAccordion defaultValue={['basic-information']}>
          <BasicInformationSection form={form} />
        </PoFormAccordion>
      ),
    },
    {
      id: 'line-items',
      title: 'Line Items',
      description: 'PO line items',
      fields: ['lines'],
      content: (form) => (
        <PoFormAccordion defaultValue={['line-items']}>
          <LineItemsSection form={form} />
        </PoFormAccordion>
      ),
    },
    {
      id: 'terms-notes',
      title: 'Terms & Notes',
      description: 'Payment, delivery terms & notes',
      fields: [
        'payment_terms',
        'delivery_terms',
        'freight_charges',
        'other_charges',
        'terms_and_conditions',
        'notes',
        'internal_notes',
      ],
      content: (form) => (
        <PoFormAccordion defaultValue={['terms-notes']}>
          <TermsNotesSection form={form} />
        </PoFormAccordion>
      ),
    },
  ]

  // On Edit mode, filter out line-items step
  return isEdit ? steps.filter((step) => step.id !== 'line-items') : steps
}

type PoFormProps = {
  po?: ModelsPurchaseOrder
  mode?: 'add' | 'edit'
  onSuccess?: () => void
  allowStepNavigation?: boolean
}

export function PoForm({
  po,
  mode = 'add',
  onSuccess,
  allowStepNavigation = true,
}: PoFormProps) {
  const isEdit = mode === 'edit' && !!po

  const { useCreatePurchaseOrder, useUpdatePurchaseOrder } = useApi()
  const { mutateAsync: createPo, isPending: isCreating } =
    useCreatePurchaseOrder()
  const { mutateAsync: updatePo, isPending: isUpdating } =
    useUpdatePurchaseOrder()

  const defaultValues = useMemo(() => getPoFormDefaults(po), [po])

  const form = useForm<PoFormValues>({
    // Cast is safe here because both schemas produce shapes compatible with PoFormValues
    resolver: zodResolver(
      (isEdit ? zUpdatePoSchema : zCreatePoSchema) as any
    ) as any,
    defaultValues,
  })

  useEffect(() => {
    form.reset(defaultValues)
  }, [defaultValues, form])

  const steps = useMemo(() => PO_FORM_STEPS(isEdit), [isEdit])

  const handleSubmit = async (values: PoFormValues) => {
    console.log(values)

    if (isEdit && po?.id) {
      await updatePo({
        path: { id: po.id },
        body: {
          ...values,
          delivery_date: formatDateForApi(values.delivery_date),
          freight_charges: Number((values as any).freight_charges ?? 0),
          other_charges: Number((values as any).other_charges ?? 0),
          lines: undefined,
        } as any,
      })
    } else {
      await createPo({
        body: {
          ...values,
          delivery_date: formatDateForApi(values.delivery_date),
          // In create mode, po_date is always present on the create schema
          po_date: formatDateForApi(
            (values as z.infer<typeof zCreatePoSchema>).po_date
          ),
          lines: undefined,
        } as ServicesCreatePurchaseOrderDto,
      })
    }

    form.reset(getPoFormDefaults(isEdit ? po : undefined))
    onSuccess?.()
  }

  const isSubmitting = form.formState.isSubmitting || isCreating || isUpdating

  return (
    <Form {...form}>
      <StepperForm
        form={form}
        steps={steps}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Update PO' : 'Create PO'}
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
