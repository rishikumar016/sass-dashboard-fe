'use client'

import { useEffect, useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import { ServicesCreateRfqdto, ServicesUpdateRfqdto } from 'client'
import {
  zModelsRfqPriority,
  zModelsRfqType,
  zPostProcurementRfqsData,
  zServicesCreateRfqdto,
  zServicesCreateRfqItemDto,
  zServicesUpdateRfqdto,
} from 'client/zod.gen'

import { useAuthStore } from '@/stores/auth-store'
import { Form } from '@/components/ui/form'
import { StepConfig, StepperForm } from '@/components/stepper-form'

import {
  BasicInformationSection,
  EvaluationSection,
  RfqFormAccordion,
  RfqItemsSection,
  SchedulingSection,
  VendorTermsSection,
} from './sections'

// create the type from the zod schema
type ModelsRfq = z.infer<typeof zPostProcurementRfqsData>['body']

type RfqFormProps = {
  rfq?: ModelsRfq
  mode?: 'add' | 'edit'
  onSuccess?: () => void
  allowStepNavigation?: boolean
}

const zModifiedSchema = zServicesCreateRfqdto.extend({
  title: z.string().min(1, { message: 'Title is required' }),
  // items should be an array and minimum one item is required
  items: z
    .array(
      zServicesCreateRfqItemDto.extend({
        item_id: z.string().min(1, { message: 'Item is required' }),
        item_description: z
          .string()
          .min(1, { message: 'Description is required' }),
        quantity: z.number().min(1, { message: 'Quantity is required' }),
      })
    )
    .min(1, { message: 'At least one item is required' }),
})

export type RfqFormValues =
  | z.infer<typeof zModifiedSchema>
  | ServicesUpdateRfqdto

const defaultRfqValues: ServicesCreateRfqdto = {
  title: '',
  description: '',
  type: zModelsRfqType.options[0],
  priority: zModelsRfqPriority.options[0],
  created_by_user_id: '',
  // default to today plus 7 days
  quotation_deadline: new Date(new Date().setDate(new Date().getDate() + 7))
    .toISOString()
    .split('T')[0],
  // default to today plus 14 days
  required_delivery_date: new Date(
    new Date().setDate(new Date().getDate() + 14)
  )
    .toISOString()
    .split('T')[0],
  department_id: undefined,
  cost_center: '',
  project_code: '',
  internal_notes: '',
  remarks: '',
  estimated_budget: 0,
  delivery_terms: '',
  payment_terms: '',
  terms_and_conditions: '',
  quality_standards: '',
  packing_instructions: '',
  vendor_instructions: '',
  warranty_requirements: '',
  evaluation_deadline: new Date(new Date().setDate(new Date().getDate() + 10))
    .toISOString()
    .split('T')[0],
  evaluation_criteria: {
    price_weight: undefined,
    quality_weight: undefined,
    delivery_time_weight: undefined,
    vendor_rating_weight: undefined,
  },
  material_request_id: undefined,
  items: [],
}

function getRfqFormDefaults(rfq?: ModelsRfq): ServicesCreateRfqdto {
  if (!rfq) {
    return { ...defaultRfqValues }
  }

  return {
    title: rfq.title,
    description: rfq.description,
    type: rfq.type,
    priority: rfq.priority,
    created_by_user_id: rfq.created_by_user_id,
    currency: rfq.currency,
    quotation_deadline: rfq.quotation_deadline
      ? new Date(rfq.quotation_deadline).toISOString().split('T')[0]
      : '',
    required_delivery_date: rfq.required_delivery_date
      ? new Date(rfq.required_delivery_date).toISOString().split('T')[0]
      : '',
    department_id: rfq.department_id,
    cost_center: rfq.cost_center,
    project_code: rfq.project_code || '',
    internal_notes: rfq.internal_notes,
    remarks: rfq.remarks,
    estimated_budget: Number(rfq.estimated_budget),
    delivery_terms: rfq.delivery_terms,
    payment_terms: rfq.payment_terms,
    terms_and_conditions: rfq.terms_and_conditions,
    quality_standards: rfq.quality_standards,
    packing_instructions: rfq.packing_instructions,
    vendor_instructions: rfq.vendor_instructions,
    warranty_requirements: rfq.warranty_requirements,
    evaluation_deadline: rfq.evaluation_deadline
      ? new Date(rfq.evaluation_deadline).toISOString().split('T')[0]
      : undefined,
    evaluation_criteria: rfq.evaluation_criteria,
    material_request_id: rfq.material_request_id,
    items:
      rfq.items?.map((item) => ({
        item_id: item.item_id,
        item_description: item.item_description,
        quantity: item.quantity,
        unit_of_measure: item.unit_of_measure,
        target_unit_price: item.target_unit_price,
        max_budget_price: item.max_budget_price,
        technical_specs: item.technical_specs,
        quality_requirements: item.quality_requirements,
        delivery_schedule: item.delivery_schedule,
        notes: item.notes,
        line_number: item.line_number,
      })) || [],
  }
}

// STEPS FOR THE RFQ FORM
const RFQ_FORM_STEPS = (isEdit: boolean): StepConfig<RfqFormValues>[] => {
  const steps: StepConfig<RfqFormValues>[] = [
    {
      id: 'basic-info',
      title: 'Basic Information',
      description: 'RFQ details & classification',
      fields: [
        'title',
        'description',
        'type',
        'priority',
        'created_by_user_id',
        'currency',
      ],
      content: (form) => (
        <RfqFormAccordion defaultValue={['basic-information']}>
          <BasicInformationSection form={form} isEdit={isEdit} />
        </RfqFormAccordion>
      ),
    },
    {
      id: 'items',
      title: 'Items',
      description: 'RFQ line items',
      fields: ['items'],
      content: (form) => (
        <RfqFormAccordion defaultValue={['items']}>
          <RfqItemsSection form={form} />
        </RfqFormAccordion>
      ),
    },
    {
      id: 'scheduling',
      title: 'Scheduling',
      description: 'Dates & department info',
      fields: [
        'quotation_deadline',
        'required_delivery_date',
        'evaluation_deadline',
        'department_id',
        'material_request_id',
      ],
      content: (form) => (
        <RfqFormAccordion defaultValue={['scheduling']}>
          <SchedulingSection form={form} isEdit={isEdit} />
        </RfqFormAccordion>
      ),
    },
    {
      id: 'vendor-terms',
      title: 'Vendor & Terms',
      description: 'Terms & conditions',
      fields: [
        'delivery_terms',
        'payment_terms',
        'terms_and_conditions',
        'quality_standards',
        'packing_instructions',
        'vendor_instructions',
        'warranty_requirements',
      ],
      content: (form) => (
        <RfqFormAccordion defaultValue={['vendor-terms']}>
          <VendorTermsSection form={form} />
        </RfqFormAccordion>
      ),
    },
    {
      id: 'evaluation',
      title: 'Evaluation & Budget',
      description: 'Evaluation criteria & budget',
      fields: [
        'evaluation_criteria',
        'estimated_budget',
        'cost_center',
        'project_code',
      ],
      content: (form) => (
        <RfqFormAccordion defaultValue={['evaluation']}>
          <EvaluationSection form={form} />
        </RfqFormAccordion>
      ),
    },
    // {
    //   id: 'additional',
    //   title: 'Additional Details',
    //   description: 'Notes & remarks',
    //   fields: ['internal_notes', 'remarks'],
    //   content: (form) => (
    //     <RfqFormAccordion defaultValue={['additional-details']}>
    //       <AdditionalDetailsSection form={form} />
    //     </RfqFormAccordion>
    //   ),
    // },
  ]

  // On Edit mode, filter out items step
  return isEdit ? steps.filter((step) => step.id !== 'items') : steps
}

export function RfqForm({
  rfq,
  mode = 'add',
  onSuccess,
  allowStepNavigation = true,
}: RfqFormProps) {
  const isEdit = mode === 'edit' && !!rfq

  const { useCreateRfq, useUpdateRfq } = useApi()
  const { mutateAsync: createRfq, isPending: isCreating } = useCreateRfq()

  const { mutateAsync: updateRfq, isPending: isUpdating } = useUpdateRfq()

  const defaultValues = useMemo(() => getRfqFormDefaults(rfq), [rfq])

  const form = useForm<RfqFormValues>({
    resolver: zodResolver(isEdit ? zServicesUpdateRfqdto : zModifiedSchema),
    defaultValues,
  })

  useEffect(() => {
    form.reset(defaultValues)
  }, [defaultValues, form])

  // STEPS FOR THE RFQ FORM
  const steps = useMemo(() => RFQ_FORM_STEPS(isEdit), [isEdit])

  // HANDLE SUBMIT FOR THE RFQ FORM
  const handleSubmit = async (values: RfqFormValues) => {
    const user = useAuthStore.getState().auth.user
    if (!user) {
      throw new Error('User not found')
    }

    const payload = {
      ...values,
      created_by_user_id: user.id,
    }

    // remove items from the update payload
    const updatePayload = {
      ...payload,
      items: undefined,

      // Convert date string (YYYY-MM-DD) to RFC3339 format (YYYY-MM-DDTHH:MM:SSZ)
      // e.g., "2025-12-04" -> "2025-12-04T00:00:00Z"
      quotation_deadline: payload.quotation_deadline
        ? `${payload.quotation_deadline}T00:00:00Z`
        : undefined,
      required_delivery_date: payload.required_delivery_date
        ? `${payload.required_delivery_date}T00:00:00Z`
        : undefined,
      evaluation_deadline: payload.evaluation_deadline
        ? `${payload.evaluation_deadline}T00:00:00Z`
        : undefined,
    }

    // @ts-ignore
    if (isEdit && rfq?.id) {
      await updateRfq({
        path: {
          // @ts-ignore
          id: rfq.id,
        },
        body: updatePayload as ServicesUpdateRfqdto,
      })
    } else {
      await createRfq({
        body: payload as ServicesCreateRfqdto,
      })
    }

    form.reset(getRfqFormDefaults(isEdit ? rfq : undefined))
    onSuccess?.()
  }

  const isSubmitting = form.formState.isSubmitting || isCreating || isUpdating

  // RENDER THE RFQ FORM
  return (
    <Form {...form}>
      <StepperForm
        form={form}
        steps={steps}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Update RFQ' : 'Create RFQ'}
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
