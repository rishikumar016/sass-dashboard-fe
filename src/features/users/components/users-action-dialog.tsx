'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import { ModelsUser } from '@varaha-erp/typescript-sdk'
import '@varaha-erp/typescript-sdk/zod.gen'
import {
  zServicesCreateUserRequest,
  zServicesUpdateUserRequest,
} from '@varaha-erp/typescript-sdk/zod.gen'
import { UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { useRoles } from '@/api/others/roles-query'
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
import { PasswordInput } from '@/components/password-input'
import { PredefinedRoles } from '../data/data'

// Schema for creating new user (with password)
const createUserSchema = zServicesCreateUserRequest
  .extend({
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  })

// Schema for updating user (without password, can't change email)
const updateUserSchema = zServicesUpdateUserRequest.extend({
  // Add email field for form display (but won't be sent to API)
  email: z.string().email('Please enter a valid email').optional(),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
})

type UserActionDialogProps = {
  dialogId?: string
  dialogData?: {
    user?: ModelsUser
    mode?: 'add' | 'edit'
  }
}

export function UsersActionDialog({
  dialogId,
  dialogData,
}: UserActionDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const currentRow = dialogData?.user
  const mode = dialogData?.mode || 'add'
  const isEdit = mode === 'edit' && !!currentRow
  const { useCreateUser, useUpdateUser, useDepartments } = useApi()
  const { mutateAsync: createUser } = useCreateUser()
  const { mutateAsync: updateUser } = useUpdateUser()

  // Fetch departments from API
  const { data: departmentsData, isLoading: departmentsLoading } =
    useDepartments()

  // Fetch roles from API
  const { data: rolesData, isLoading: rolesLoading } = useRoles()

  // Get user data from ModelsUser type
  const getUserData = () => {
    if (!isEdit || !currentRow) {
      return {
        full_name: '',
        email: '',
        employee_id: '',
        department_id: '',
        role_id: '',
        status: 'Active' as const,
        password: '',
        confirmPassword: '',
      }
    }

    // currentRow is ModelsUser from the SDK
    return {
      full_name: currentRow?.full_name || '',
      email: currentRow?.email || '',
      employee_id: currentRow?.employee_id || '',
      department_id: currentRow?.department?.id || '',
      role_id: currentRow?.role?.id || '',
      status: (currentRow?.status as 'Active' | 'Inactive') || 'Active',
      password: '',
      confirmPassword: '',
    }
  }

  const form = useForm<any>({
    resolver: zodResolver(isEdit ? updateUserSchema : createUserSchema),
    defaultValues: getUserData(),
  })

  // Update form values when user data changes (for edit mode)
  useEffect(() => {
    if (isEdit && currentRow) {
      const userData = getUserData()
      form.reset(userData)
    }
  }, [isEdit, currentRow])

  const onSubmit = async (values: any) => {
    // Helper function to convert empty strings to undefined
    const cleanData = (data: any) => {
      const cleaned: any = {}
      for (const key in data) {
        if (data[key] === '') {
          cleaned[key] = undefined
        } else {
          cleaned[key] = data[key]
        }
      }
      return cleaned
    }

    const actionText = isEdit ? 'update' : 'create'
    const actioningText = isEdit ? 'Updating' : 'Creating'

    // Close dialog immediately
    form.reset()
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }

    // Handle API call with toast feedback
    const promise = async () => {
      if (isEdit && currentRow) {
        // Update existing user (email cannot be changed)
        const { email, password, confirmPassword, ...updateData } = values
        const cleanedData = cleanData(updateData)

        await updateUser({
          path: {
            id: (currentRow as any).id || '',
          },
          body: cleanedData,
        })
      } else {
        // Create new user
        const { confirmPassword, ...createData } = values
        const cleanedData = cleanData(createData)

        await createUser({
          body: cleanedData,
        })
      }
    }

    toast.promise(promise(), {
      loading: `${actioningText} user...`,
      success: `User ${actionText}d successfully! ${values.full_name} has been ${actionText}d.`,
      error: `Failed to ${actionText} user. Please try again or contact support.`,
    })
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
            <UserPlus className='h-5 w-5' />
            {isEdit ? 'Edit User' : 'Add New User'}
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
              id='user-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-6'
            >
              {/* Personal Information Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Personal Information
                </h3>

                <FormField
                  control={form.control}
                  name='full_name'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder='John Doe'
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
                  name='employee_id'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Employee ID{' '}
                        <span className='text-muted-foreground text-xs'>
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder='EMP001' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Contact & Department Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Contact & Department
                </h3>

                <FormField
                  control={form.control}
                  name='email'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Email
                        {isEdit && (
                          <span className='text-muted-foreground ml-1 text-xs'>
                            (Cannot be changed)
                          </span>
                        )}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type='email'
                          placeholder='john.doe@example.com'
                          autoComplete='email'
                          disabled={isEdit}
                          className={
                            isEdit ? 'cursor-not-allowed opacity-60' : ''
                          }
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Role & Permissions Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Status, Role & Department
                </h3>

                <div className='grid grid-cols-3 gap-4'>
                  <FormField
                    control={form.control}
                    name='status'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select status' />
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
                    name='role_id'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>User Role</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={rolesLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  rolesLoading
                                    ? 'Loading roles...'
                                    : 'Select a role'
                                }
                              />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {rolesData?.data.map((role) => {
                              // Find matching predefined role for styling
                              const predefinedRole = PredefinedRoles.find(
                                (pr) => pr.value === role.name
                              )
                              const Icon = predefinedRole?.icon

                              return (
                                <SelectItem key={role.id} value={role.id || ''}>
                                  <div className='flex items-center gap-2'>
                                    {Icon && <Icon className='h-4 w-4' />}
                                    <span>
                                      {predefinedRole?.label || role.name}
                                    </span>
                                  </div>
                                </SelectItem>
                              )
                            })}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='department_id'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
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

              {/* Security Section - Only show when adding new user */}
              {!isEdit && (
                <div className='space-y-4'>
                  <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                    Security
                  </h3>

                  <div className='grid grid-cols-2 gap-4'>
                    <FormField
                      control={form.control}
                      name='password'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <PasswordInput
                              placeholder='••••••••'
                              autoComplete='new-password'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name='confirmPassword'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <PasswordInput
                              placeholder='••••••••'
                              autoComplete='new-password'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}
            </form>
          </Form>
        </div>

        <DialogFooter className='gap-2'>
          <Button type='button' variant='outline' onClick={handleCancel}>
            Cancel
          </Button>
          <Button type='submit' form='user-form'>
            {isEdit ? 'Update User' : 'Create User'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
