'use client'

import { useEffect, useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import {
  ModelsVendorQuotation,
  ServicesCreateQuotationDto,
} from 'client/types.gen'
import {
  zServicesCreateQuotationDto,
  zServicesUpdateQuotationDto,
} from 'client/zod.gen'

import { formatDateForInput } from '@/lib/utils'
import { Accordion } from '@/components/ui/accordion'
import { Form } from '@/components/ui/form'
import { StepConfig, StepperForm } from '@/components/stepper-form'

import {
  BasicInformationSection,
  FinancialsSection,
  ItemsSection,
  TermsSection,
} from './sections'

type QuotationFormProps = {
  mode?: 'add' | 'edit'
  onSuccess?: () => void
  allowStepNavigation?: boolean
  quotation?: ModelsVendorQuotation
}

const zModifiedSchema = zServicesCreateQuotationDto.extend({
  rfq_id: z.string().min(1, { message: 'RFQ is required' }),
  vendor_id: z.string().min(1, { message: 'Vendor is required' }),
})

export type QuotationFormValues =
  | z.infer<typeof zModifiedSchema>
  | z.infer<typeof zServicesUpdateQuotationDto>

const defaultQuotationValues: QuotationFormValues = {
  rfq_id: '',
  vendor_id: '',
  submitted_by: '',
  submitter_email: '',
  submitter_phone: '',
  valid_from: new Date().toISOString().split('T')[0],
  valid_until: new Date(new Date().setDate(new Date().getDate() + 14))
    .toISOString()
    .split('T')[0],
  payment_terms: 'NET_30',
  delivery_terms: '',
  delivery_lead_time: 0,
  partial_delivery: false,
  warranty_period: 0,
  warranty_terms: '',
  quality_certificates: '',
  compliance_documents: '',
  packing_charges: 0,
  freight_charges: 0,
  insurance_charges: 0,
  other_charges: 0,
  tax_amount: 0,
  currency: 'INR',
  vendor_notes: '',
  attachment_urls: [],
  items: [],
}

function getQuotationFormDefaults(
  quotation?: ModelsVendorQuotation
): QuotationFormValues {
  if (!quotation) {
    return { ...defaultQuotationValues }
  }

  return {
    ...quotation,
    valid_from: formatDateForInput(quotation.valid_from),
    valid_until: formatDateForInput(quotation.valid_until),
    delivery_lead_time: Number(quotation.delivery_lead_time),
    packing_charges: Number(quotation.packing_charges),
    freight_charges: Number(quotation.freight_charges),
    insurance_charges: Number(quotation.insurance_charges),
    other_charges: Number(quotation.other_charges),
    tax_amount: Number(quotation.tax_amount),
    items:
      quotation.items?.map((item) => ({
        item_id: item.id,
        item_description: item.item_description,
        quoted_quantity: item.quoted_quantity,
        unit_price: Number(item.unit_price),
        unit_of_measure: item.unit_of_measure,
      })) || [],
  }
}

// STEPS FOR THE QUOTATION FORM
const QUOTATION_FORM_STEPS = (
  isEdit: boolean
): StepConfig<QuotationFormValues>[] => {
  const steps: StepConfig<QuotationFormValues>[] = [
    {
      id: 'basic-info',
      title: 'Basic Info',
      description: 'Vendor & Validity',
      fields: [
        'rfq_id',
        'vendor_id',
        'valid_from',
        'valid_until',
        'submitted_by',
        'submitter_email',
        'submitter_phone',
      ],
      content: (form) => (
        <Accordion type='multiple' defaultValue={['basic-information']}>
          <BasicInformationSection form={form} />
        </Accordion>
      ),
    },
    {
      id: 'items',
      title: 'Items',
      description: 'Quoted Items',
      fields: ['items'],
      content: (form) => (
        <Accordion type='multiple' defaultValue={['items']}>
          <ItemsSection form={form} />
        </Accordion>
      ),
    },
    {
      id: 'terms',
      title: 'Terms',
      description: 'Delivery & Warranty',
      fields: [
        'payment_terms',
        'delivery_terms',
        'delivery_lead_time',
        'warranty_period',
        'warranty_terms',
        'quality_certificates',
        'compliance_documents',
        'partial_delivery',
      ],
      content: (form) => (
        <Accordion type='multiple' defaultValue={['terms']}>
          <TermsSection form={form} />
        </Accordion>
      ),
    },
    {
      id: 'financials',
      title: 'Financials',
      description: 'Charges & Taxes',
      fields: [
        'currency',
        'tax_amount',
        'packing_charges',
        'freight_charges',
        'insurance_charges',
        'other_charges',
      ],
      content: (form) => (
        <Accordion type='multiple' defaultValue={['financials']}>
          <FinancialsSection form={form} />
        </Accordion>
      ),
    },
  ]

  return isEdit ? steps.filter((step) => step.id !== 'items') : steps
}

export function QuotationForm({
  mode = 'add',
  onSuccess,
  allowStepNavigation = true,
  quotation,
}: QuotationFormProps) {
  const isEdit = mode === 'edit'
  const { useCreateQuotation, useUpdateQuotation } = useApi()
  const { mutateAsync: createQuotation } = useCreateQuotation()
  const { mutateAsync: updateQuotation } = useUpdateQuotation()

  // DEFAULT VALUES FOR THE QUOTATION FORM
  const defaultValues = useMemo(
    () => getQuotationFormDefaults(quotation),
    [quotation]
  )

  // FORM FOR THE QUOTATION FORM
  const form = useForm<QuotationFormValues>({
    resolver: zodResolver(
      isEdit ? zServicesUpdateQuotationDto : zModifiedSchema
    ),
    defaultValues,
  })

  // RESET THE FORM WHEN THE DEFAULT VALUES CHANGE
  useEffect(() => {
    form.reset(defaultValues)
  }, [defaultValues, form])

  // STEPS FOR THE QUOTATION FORM
  const steps = useMemo(() => QUOTATION_FORM_STEPS(isEdit), [isEdit])

  // HANDLE SUBMIT FOR THE QUOTATION FORM
  const handleSubmit = async (values: QuotationFormValues) => {
    if (isEdit && quotation?.id) {
      await updateQuotation({
        path: {
          id: quotation.id,
        },
        body: values,
      })
    } else {
      await createQuotation({
        body: values as ServicesCreateQuotationDto,
      })
    }

    form.reset(getQuotationFormDefaults(isEdit ? quotation : undefined))
    onSuccess?.()
  }

  return (
    <Form {...form}>
      <StepperForm<QuotationFormValues>
        form={form}
        steps={steps}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Update Quotation' : 'Create Quotation'}
        nextLabel='Continue'
        previousLabel='Back'
        allowStepNavigation={allowStepNavigation}
        initialCompletedSteps={
          isEdit ? steps.map((_, index) => index) : undefined
        }
      />
    </Form>
  )
}
