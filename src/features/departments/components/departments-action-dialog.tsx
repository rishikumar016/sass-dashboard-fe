'use client'

import { useEffect } from 'react'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import {
  ModelsDepartment,
  ServicesCreateDepartmentRequest,
} from '@varaha-erp/typescript-sdk'
import '@varaha-erp/typescript-sdk/zod.gen'
import {
  zServicesCreateDepartmentRequest,
  zServicesUpdateDepartmentRequest,
} from '@varaha-erp/typescript-sdk/zod.gen'
import { Building2 } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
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

type DepartmentsActionDialogProps = {
  dialogId?: string
  dialogData?: {
    department?: ModelsDepartment
    mode?: 'add' | 'edit'
  }
}

// CODE SHOULD MATCH THIS PATTERN "DEPT-001 or DEPT"
const CODE_PATTERN = /^[A-Z]{3,}-\d{2,3}$|^[A-Z]{3,}$/
// EXTENDED SCHEMA
const ExtendedServicesCreateDepartmentRequest =
  zServicesCreateDepartmentRequest.extend({
    code: z
      .string()
      .min(3)
      .regex(CODE_PATTERN, 'Code must match the pattern "DEPT-001 or DEPT"'),
  })

const ExtendedServicesUpdateDepartmentRequest =
  zServicesUpdateDepartmentRequest.extend({
    code: z
      .string()
      .min(3)
      .regex(CODE_PATTERN, 'Code must match the pattern "DEPT-001 or DEPT"'),
  })

type DepartmentFormValues =
  | z.infer<typeof ExtendedServicesCreateDepartmentRequest>
  | z.infer<typeof ExtendedServicesUpdateDepartmentRequest>

export function DepartmentsActionDialog({
  dialogId,
  dialogData,
}: DepartmentsActionDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const currentRow = dialogData?.department
  const mode = dialogData?.mode || 'add'
  const isEdit = mode === 'edit' && !!currentRow
  const { useDepartments, useCreateDepartment, useUpdateDepartment } = useApi()

  const { mutateAsync: createDepartment } = useCreateDepartment()
  const { mutateAsync: updateDepartment } = useUpdateDepartment()

  // Fetch departments from API
  const { data: departmentsData, isLoading: departmentsLoading } =
    useDepartments()

  // Get department data from ModelsDepartment type
  const getDepartmentData = () => {
    if (!isEdit || !currentRow) {
      return {
        name: '',
        code: '',
        description: '',
        parent_id: undefined,
        is_active: true as const,
      }
    }

    // currentRow is ModelsDepartment from the SDK
    return {
      name: currentRow?.name || '',
      code: currentRow?.code || '',
      description: currentRow?.description || '',
      parent_id: currentRow?.parent?.id || '',
      is_active: currentRow?.is_active || true,
    }
  }

  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(
      isEdit
        ? ExtendedServicesUpdateDepartmentRequest
        : ExtendedServicesCreateDepartmentRequest
    ),
    defaultValues: getDepartmentData(),
  })

  // Update form values when department data changes (for edit mode)
  useEffect(() => {
    if (isEdit && currentRow) {
      const departmentData = getDepartmentData()
      form.reset(departmentData)
    }
  }, [isEdit, currentRow])

  const onSubmit = async (values: DepartmentFormValues) => {
    // Close dialog immediately
    form.reset()
    closeDialog()

    // Handle API call with toast feedback
    if (isEdit && currentRow) {
      await updateDepartment({
        path: {
          id: currentRow?.id || '',
        },
        body: values,
      })
    } else {
      // Create new department
      await createDepartment({
        body: values as ServicesCreateDepartmentRequest,
      })
    }
  }

  const handleCancel = () => {
    form.reset()
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }
  }

  return (
    <>
      <DialogContent className='flex max-h-[90vh] flex-col overflow-hidden sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-xl'>
            <Building2 className='h-5 w-5' />
            {isEdit ? 'Edit Department' : 'Add New Department'}
          </DialogTitle>
          {isEdit && (
            <DialogDescription>
              Leave password fields empty to keep current password.
            </DialogDescription>
          )}
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-1'>
          <Form {...form}>
            <form
              id='department-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-6'
            >
              {/* Personal Information Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Department Information
                </h3>

                <FormField
                  control={form.control}
                  name='name'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder='Department Name'
                          autoComplete='name'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='code'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Code{' '}
                        {/* <span className='text-muted-foreground text-xs'>
                          (Required)
                        </span> */}
                      </FormLabel>
                      <FormControl>
                        <Input placeholder='DEPT001' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Contact & Department Section */}
              <div className='space-y-4'>
                <FormField
                  control={form.control}
                  name='description'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Description
                        {isEdit && (
                          <span className='text-muted-foreground ml-1 text-xs'>
                            (Optional)
                          </span>
                        )}
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Department Description'
                          autoComplete='description'
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Status & Parent Department Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Status & Parent Department
                </h3>

                <div className='grid grid-cols-2 gap-4'>
                  <FormField
                    control={form.control}
                    name='is_active'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select
                          onValueChange={(value) =>
                            field.onChange(value === 'Active')
                          }
                          value={
                            field.value === undefined
                              ? undefined
                              : field.value
                                ? 'Active'
                                : 'Inactive'
                          }
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select Status' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='Active'>Active</SelectItem>
                            <SelectItem value='Inactive'>Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='parent_id'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Parent Department</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={departmentsLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  departmentsLoading
                                    ? 'Loading departments...'
                                    : 'Select a department'
                                }
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {departmentsData?.data?.map((department) => {
                              // Find matching predefined role for styling
                              return (
                                <SelectItem
                                  key={department.id}
                                  value={department.id || ''}
                                >
                                  {department.name}
                                </SelectItem>
                              )
                            })}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </form>
          </Form>
        </div>

        <DialogFooter className='gap-2'>
          <Button type='button' variant='outline' onClick={handleCancel}>
            Cancel
          </Button>
          <Button type='submit' form='department-form'>
            {isEdit ? 'Update Department' : 'Create Department'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
