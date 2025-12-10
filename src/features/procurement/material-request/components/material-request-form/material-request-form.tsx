'use client'

import { useEffect, useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import {
  ModelsMaterialRequest,
  ServicesCreateMaterialRequestDto,
  ServicesUpdateMaterialRequestDto,
} from 'client'
import {
  zModelsMaterialRequestPriority,
  zModelsMaterialRequestType,
  zServicesCreateMaterialRequestDto,
  zServicesCreateMaterialRequestItemDto,
  zServicesUpdateMaterialRequestDto,
} from 'client/zod.gen'

import { useAuthStore } from '@/stores/auth-store'
import { Form } from '@/components/ui/form'
import { StepConfig, StepperForm } from '@/components/stepper-form'

import {
  BasicInformationSection,
  MaterialRequestFormAccordion,
  MaterialRequestItemsSection,
  SchedulingSection,
} from './sections'

type MaterialRequestFormProps = {
  materialRequest?: ModelsMaterialRequest
  mode?: 'add' | 'edit'
  onSuccess?: () => void
  allowStepNavigation?: boolean
}

const zModifiedSchema = zServicesCreateMaterialRequestDto.extend({
  title: z.string().min(1, { message: 'Title is required' }),
  // items should be an array and minimum one item is required
  items: z
    .array(zServicesCreateMaterialRequestItemDto)
    .min(1, { message: 'At least one item is required' }),
})

export type MaterialRequestFormValues =
  | z.infer<typeof zModifiedSchema>
  | ServicesUpdateMaterialRequestDto

const defaultMaterialRequestValues: ServicesCreateMaterialRequestDto = {
  title: '',
  description: '',
  type: 'PRODUCTION',
  priority: 'MEDIUM',
  requested_by_user_id: '',
  // default to today's date
  requested_date: new Date().toISOString().split('T')[0],
  // default to tomorrow's date
  required_by_date: new Date(new Date().setDate(new Date().getDate() + 1))
    .toISOString()
    .split('T')[0],
  is_urgent: false,
  department_id: undefined,
  cost_center: '',
  budget_reference: '',
  project_code: '',
  work_order_id: undefined,
  internal_notes: '',
  remarks: '',
  items: [],
}

function getMaterialRequestFormDefaults(
  materialRequest?: ModelsMaterialRequest
): ServicesCreateMaterialRequestDto {
  if (!materialRequest) {
    return { ...defaultMaterialRequestValues }
  }

  return {
    title: materialRequest.title || '',
    description: materialRequest.description || '',
    type: zModelsMaterialRequestType.enum.PRODUCTION || 'PRODUCTION',
    priority: zModelsMaterialRequestPriority.enum.MEDIUM || 'MEDIUM',

    requested_by_user_id: materialRequest.requested_by_user_id || '',
    requested_date: materialRequest.requested_date
      ? new Date(materialRequest.requested_date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    required_by_date: materialRequest.required_by_date
      ? new Date(materialRequest.required_by_date).toISOString().split('T')[0]
      : '',
    is_urgent: materialRequest.is_urgent ?? false,
    department_id: materialRequest.department_id || '',
    cost_center: materialRequest.cost_center || '',
    budget_reference: materialRequest.budget_reference || '',
    project_code: materialRequest.project_code || '',
    work_order_id: materialRequest.work_order_id || '',
    internal_notes: materialRequest.internal_notes || '',
    remarks: materialRequest.remarks || '',
    items:
      materialRequest.items?.map((item) => ({
        item_id: item.item_id || '',
        quantity_requested: item.quantity_requested || 0,
        unit_of_measure: item.unit_of_measure || '',
        estimated_cost: undefined,
        purpose: item.purpose || '',
        justification: item.justification || '',
        notes: item.notes || '',
        preferred_vendor_id: item.preferred_vendor_id || null,
      })) || [],
  }
}

const MATERIAL_REQUEST_FORM_STEPS = (
  isEdit: boolean
): StepConfig<MaterialRequestFormValues>[] => {
  const steps: StepConfig<MaterialRequestFormValues>[] = [
    {
      id: 'basic-info',
      title: 'Basic Information',
      description: 'Request details & classification',
      fields: [
        'title',
        'description',
        'type',
        'priority',
        'is_urgent',
        'requested_by_user_id',
      ],
      content: (form) => (
        <MaterialRequestFormAccordion defaultValue={['basic-information']}>
          <BasicInformationSection form={form} isEdit={isEdit} />
        </MaterialRequestFormAccordion>
      ),
    },
    {
      id: 'items',
      title: 'Items',
      description: 'Materials needed',
      fields: ['items'],
      content: (form) => (
        <MaterialRequestFormAccordion defaultValue={['items']}>
          <MaterialRequestItemsSection form={form} />
        </MaterialRequestFormAccordion>
      ),
    },
    {
      id: 'scheduling',
      title: 'Scheduling',
      description: 'Dates & department info',
      fields: [
        'requested_date',
        'required_by_date',
        'department_id',
        'work_order_id',
      ],
      content: (form) => (
        <MaterialRequestFormAccordion defaultValue={['scheduling']}>
          <SchedulingSection form={form} isEdit={isEdit} />
        </MaterialRequestFormAccordion>
      ),
    },
    // {
    //   id: 'additional',
    //   title: 'Additional Details',
    //   description: 'Budget & notes',
    //   fields: [
    //     'cost_center',
    //     'budget_reference',
    //     'project_code',
    //     'internal_notes',
    //     'remarks',
    //   ],
    //   content: (form) => (
    //     <MaterialRequestFormAccordion defaultValue={['additional-details']}>
    //       <AdditionalDetailsSection form={form} />
    //     </MaterialRequestFormAccordion>
    //   ),
    // },
  ]

  // On Edit mode, filter out items step
  return isEdit ? steps.filter((step) => step.id !== 'items') : steps
}

export function MaterialRequestForm({
  materialRequest,
  mode = 'add',
  onSuccess,
  allowStepNavigation = true,
}: MaterialRequestFormProps) {
  const isEdit = mode === 'edit' && !!materialRequest

  const { useCreateMaterialRequest, useUpdateMaterialRequest } = useApi()
  const { mutateAsync: createMaterialRequest, isPending: isCreating } =
    useCreateMaterialRequest()

  const { mutateAsync: updateMaterialRequest, isPending: isUpdating } =
    useUpdateMaterialRequest()

  const defaultValues = useMemo(
    () => getMaterialRequestFormDefaults(materialRequest),
    [materialRequest]
  )

  const form = useForm<MaterialRequestFormValues>({
    resolver: zodResolver(
      isEdit ? zServicesUpdateMaterialRequestDto : zModifiedSchema
    ),
    defaultValues,
  })

  useEffect(() => {
    form.reset(defaultValues)
  }, [defaultValues, form])

  const steps = useMemo(() => MATERIAL_REQUEST_FORM_STEPS(isEdit), [isEdit])

  const handleSubmit = async (values: MaterialRequestFormValues) => {
    const user = useAuthStore.getState().auth.user
    if (!user) {
      throw new Error('User not found')
    }

    const payload = {
      ...values,
      requested_by_user_id: user.id,
    }

    // remove work_order_id and items also from the payload
    const updatePayload = {
      ...payload,
      work_order_id: undefined,
      items: undefined,
      requested_date: undefined,
      department_id: undefined,

      // Convert date string (YYYY-MM-DD) to RFC3339 format (YYYY-MM-DDTHH:MM:SSZ)
      // e.g., "2025-12-04" -> "2025-12-04T00:00:00Z"
      required_by_date: payload.required_by_date
        ? `${payload.required_by_date}T00:00:00Z`
        : undefined,
    }

    if (isEdit && materialRequest?.id) {
      await updateMaterialRequest({
        path: {
          id: materialRequest.id,
        },
        body: updatePayload as ServicesUpdateMaterialRequestDto,
      })
    } else {
      await createMaterialRequest({
        body: payload as ServicesCreateMaterialRequestDto,
      })
    }

    form.reset(
      getMaterialRequestFormDefaults(isEdit ? materialRequest : undefined)
    )
    onSuccess?.()
  }

  const isSubmitting = form.formState.isSubmitting || isCreating || isUpdating

  return (
    <Form {...form}>
      <StepperForm
        form={form}
        steps={steps}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Update Request' : 'Create Request'}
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
