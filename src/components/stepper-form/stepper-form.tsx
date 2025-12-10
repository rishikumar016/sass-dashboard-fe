import { ReactNode, useEffect } from 'react'
import { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

import { StepperProvider, useStepperContext } from './stepper-context'

export interface StepConfig<TFieldValues extends FieldValues = FieldValues> {
  id: string
  title: string
  description?: string
  fields: Path<TFieldValues>[]
  content: (form: UseFormReturn<TFieldValues>) => ReactNode
  optional?: boolean
}

interface StepperFormProps<TFieldValues extends FieldValues = FieldValues> {
  form: UseFormReturn<TFieldValues>
  steps: StepConfig<TFieldValues>[]
  onSubmit: (data: TFieldValues) => void | Promise<void>
  submitLabel?: string
  nextLabel?: string
  previousLabel?: string
  allowStepNavigation?: boolean
  initialData?: Partial<TFieldValues>
  isSubmitting?: boolean
  initialCompletedSteps?: number[]
}

function StepperFormContent<TFieldValues extends FieldValues = FieldValues>({
  form,
  steps,
  onSubmit,
  submitLabel = 'Submit',
  nextLabel = 'Next',
  previousLabel = 'Previous',
  allowStepNavigation = false,
  isSubmitting = false,
}: Omit<StepperFormProps<TFieldValues>, 'initialData'>) {
  const {
    currentStep,
    completedSteps,
    setCompletedSteps,
    formData,
    setFormData,
    goToNextStep,
    goToPreviousStep,
    goToStep,
    isFirstStep,
    isLastStep,
  } = useStepperContext<TFieldValues>()

  const currentStepConfig = steps[currentStep]

  // Sync form data from context when step changes
  useEffect(() => {
    // Load saved data for current step from context
    currentStepConfig.fields.forEach((field) => {
      if (formData[field] !== undefined) {
        form.setValue(field, formData[field] as any)
      }
    })

    // Clear errors for current step fields when data is loaded
    currentStepConfig.fields.forEach((field) => {
      form.clearErrors(field)
    })
  }, [currentStep, formData, currentStepConfig.fields, form])

  // Watch for field changes and clear errors when field becomes valid
  useEffect(() => {
    const subscription = form.watch((_, { name }) => {
      if (
        name &&
        currentStepConfig.fields.includes(name as Path<TFieldValues>)
      ) {
        // Trigger validation for the changed field
        form.trigger(name as Path<TFieldValues>)
      }
    })
    return () => subscription.unsubscribe()
  }, [form, currentStepConfig.fields])

  const validateStep = async (stepIndex: number): Promise<boolean> => {
    const step = steps[stepIndex]

    // If step is optional and has no values, skip validation
    if (step.optional) {
      const hasValues = step.fields.some((field) => {
        const value = form.getValues(field)
        return value !== undefined && value !== '' && value !== null
      })
      if (!hasValues) return true
    }

    // Trigger validation for all fields in this step
    const isValid = await form.trigger(step.fields)
    return isValid
  }

  const handleNext = async () => {
    if (isSubmitting) return
    const isValid = await validateStep(currentStep)

    if (isValid) {
      // Save current step data to context
      const currentStepData = currentStepConfig.fields.reduce((acc, field) => {
        acc[field] = form.getValues(field)
        return acc
      }, {} as Partial<TFieldValues>)

      setFormData((prev) => ({ ...prev, ...currentStepData }))
      setCompletedSteps((prev) => new Set(prev).add(currentStep))
      goToNextStep()
    }
  }

  const handlePrevious = () => {
    if (isSubmitting) return
    // Save current data before going back
    const currentStepData = currentStepConfig.fields.reduce((acc, field) => {
      acc[field] = form.getValues(field)
      return acc
    }, {} as Partial<TFieldValues>)

    setFormData((prev) => ({ ...prev, ...currentStepData }))
    goToPreviousStep()
  }

  const handleStepClick = async (stepIndex: number) => {
    if (!allowStepNavigation) return
    if (isSubmitting) return

    // Save current step data before navigating
    const currentStepData = currentStepConfig.fields.reduce((acc, field) => {
      acc[field] = form.getValues(field)
      return acc
    }, {} as Partial<TFieldValues>)

    setFormData((prev) => ({ ...prev, ...currentStepData }))

    // If going backwards, allow it
    if (stepIndex < currentStep) {
      goToStep(stepIndex)
      return
    }

    // If going forwards, validate all steps in between
    let canNavigate = true
    for (let i = currentStep; i < stepIndex; i++) {
      const isValid = await validateStep(i)
      if (!isValid) {
        canNavigate = false
        break
      }
      setCompletedSteps((prev) => new Set(prev).add(i))
    }

    if (canNavigate) {
      goToStep(stepIndex)
    }
  }

  const handleSubmit = async () => {
    if (isSubmitting) return
    const isValid = await validateStep(currentStep)

    if (isValid) {
      // Collect all form data including current step
      const currentStepData = currentStepConfig.fields.reduce((acc, field) => {
        acc[field] = form.getValues(field)
        return acc
      }, {} as Partial<TFieldValues>)

      const finalData = { ...formData, ...currentStepData } as TFieldValues

      setCompletedSteps((prev) => new Set(prev).add(currentStep))

      // Call the onSubmit with the complete data
      await onSubmit(finalData)
    }
  }

  return (
    <div className='w-full space-y-8'>
      {/* Custom Stepper Header matching design */}
      <div className='flex w-full items-start'>
        {steps.map((step, index) => {
          const isCompleted = completedSteps.has(index)
          const isActive = index === currentStep
          const isClickable =
            allowStepNavigation && (index <= currentStep || isCompleted)

          return (
            <div key={step.id} className='flex flex-1 items-start'>
              <Button
                type='button'
                variant='ghost'
                onClick={() => isClickable && handleStepClick(index)}
                disabled={!isClickable}
                className='flex h-auto items-start gap-3 p-0 hover:bg-transparent disabled:cursor-not-allowed'
              >
                <div
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors',
                    isActive &&
                      'border-primary bg-primary text-primary-foreground',
                    isCompleted &&
                      !isActive &&
                      'border-primary bg-primary text-primary-foreground',
                    !isActive &&
                      !isCompleted &&
                      'border-muted-foreground/30 bg-background text-muted-foreground'
                  )}
                >
                  {isCompleted ? (
                    <Check className='h-4 w-4' />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <div className='flex flex-col items-start text-left'>
                  <p
                    className={cn(
                      'text-sm font-medium',
                      isActive && 'text-foreground',
                      !isActive && 'text-muted-foreground'
                    )}
                  >
                    {step.title}
                  </p>
                  {step.description && (
                    <p className='text-muted-foreground text-xs'>
                      {step.description}
                    </p>
                  )}
                  {step.optional && (
                    <p className='text-muted-foreground/70 text-xs italic'>
                      (Optional)
                    </p>
                  )}
                </div>
              </Button>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'mx-2 mt-4 h-0.5 flex-1 transition-colors',
                    isCompleted ? 'bg-primary' : 'bg-muted-foreground/30'
                  )}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className='pt-6'>
          <div key={currentStepConfig.id} className='space-y-4'>
            {currentStepConfig.content(form)}
          </div>
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className='flex items-center justify-between gap-4'>
        <Button
          type='button'
          variant='outline'
          onClick={handlePrevious}
          disabled={isFirstStep || isSubmitting}
          className='gap-2'
        >
          <ChevronLeft className='h-4 w-4' />
          {previousLabel}
        </Button>

        {!isLastStep ? (
          <Button
            type='button'
            onClick={handleNext}
            className='gap-2'
            disabled={isSubmitting}
          >
            {nextLabel}
            <ChevronRight className='h-4 w-4' />
          </Button>
        ) : (
          <Button type='button' onClick={handleSubmit} disabled={isSubmitting}>
            {submitLabel}
          </Button>
        )}
      </div>

      {/* Progress Indicator */}
      {/* <div className='space-y-2'>
        <div className='text-muted-foreground flex items-center justify-between text-sm'>
          <span>
            Step {currentStep + 1} of {steps.length}
          </span>
          <span>
            {Math.round(((currentStep + 1) / steps.length) * 100)}% Complete
          </span>
        </div>
        <div className='bg-muted h-2 w-full overflow-hidden rounded-full'>
          <div
            className='bg-primary h-full transition-all duration-300'
            style={{
              width: `${((currentStep + 1) / steps.length) * 100}%`,
            }}
          />
        </div>
      </div> */}
    </div>
  )
}

export function StepperForm<TFieldValues extends FieldValues = FieldValues>(
  props: StepperFormProps<TFieldValues>
) {
  const { steps, initialData, initialCompletedSteps, ...rest } = props

  return (
    <StepperProvider<TFieldValues>
      totalSteps={steps.length}
      initialData={initialData}
      initialCompletedSteps={initialCompletedSteps}
    >
      <StepperFormContent {...rest} steps={steps} />
    </StepperProvider>
  )
}
