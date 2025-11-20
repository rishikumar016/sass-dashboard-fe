import {
  createContext,
  useContext,
  useState,
  ReactNode,
  Dispatch,
  SetStateAction,
} from 'react'
import { FieldValues } from 'react-hook-form'

interface StepperContextValue<TFieldValues extends FieldValues = FieldValues> {
  currentStep: number
  setCurrentStep: Dispatch<SetStateAction<number>>
  completedSteps: Set<number>
  setCompletedSteps: Dispatch<SetStateAction<Set<number>>>
  totalSteps: number
  formData: Partial<TFieldValues>
  setFormData: Dispatch<SetStateAction<Partial<TFieldValues>>>
  goToNextStep: () => void
  goToPreviousStep: () => void
  goToStep: (step: number) => void
  isFirstStep: boolean
  isLastStep: boolean
  resetStepper: () => void
}

const StepperContext = createContext<StepperContextValue | undefined>(undefined)

export function useStepperContext<
  TFieldValues extends FieldValues = FieldValues,
>() {
  const context = useContext(StepperContext) as
    | StepperContextValue<TFieldValues>
    | undefined
  if (!context) {
    throw new Error('useStepperContext must be used within a StepperProvider')
  }
  return context
}

interface StepperProviderProps<TFieldValues extends FieldValues = FieldValues> {
  children: ReactNode
  totalSteps: number
  initialData?: Partial<TFieldValues>
  initialCompletedSteps?: number[]
}

export function StepperProvider<
  TFieldValues extends FieldValues = FieldValues,
>({
  children,
  totalSteps,
  initialData = {},
  initialCompletedSteps = [],
}: StepperProviderProps<TFieldValues>) {
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(
    new Set(initialCompletedSteps)
  )
  const [formData, setFormData] = useState<Partial<TFieldValues>>(initialData)

  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === totalSteps - 1

  const goToNextStep = () => {
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1))
  }

  const goToPreviousStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  const goToStep = (step: number) => {
    if (step >= 0 && step < totalSteps) {
      setCurrentStep(step)
    }
  }

  const resetStepper = () => {
    setCurrentStep(0)
    setCompletedSteps(new Set(initialCompletedSteps))
    setFormData(initialData)
  }

  const value: StepperContextValue<TFieldValues> = {
    currentStep,
    setCurrentStep,
    completedSteps,
    setCompletedSteps,
    totalSteps,
    formData,
    setFormData,
    goToNextStep,
    goToPreviousStep,
    goToStep,
    isFirstStep,
    isLastStep,
    resetStepper,
  }

  return (
    <StepperContext.Provider value={value as StepperContextValue}>
      {children}
    </StepperContext.Provider>
  )
}
