import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLoaderData } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsRole } from '@varaha-erp/typescript-sdk'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PredefinedRoles } from '@/features/users/data/data'

const profileFormSchema = z.object({
  full_name: z
    .string()
    .min(2, 'Full name must be at least 2 characters.')
    .max(100, 'Full name must not be longer than 100 characters.'),
  email: z.string().email('Please enter a valid email address.'),
  employee_id: z.string().optional(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

export function ProfileForm() {
  const { user: currentUser } = useLoaderData({ from: '/_authenticated' })
  const { useUpdateCurrentUser } = useApi()
  const { mutateAsync: updateProfile } = useUpdateCurrentUser()

  const role = currentUser?.role as ModelsRole
  const userType = PredefinedRoles.find(({ value }) => value === role?.name)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      full_name: currentUser?.full_name || '',
      email: currentUser?.email || '',
      employee_id: currentUser?.employee_id || '',
    },
    mode: 'onChange',
  })

  const onSubmit = (data: ProfileFormValues) => {
    if (!currentUser?.id) return

    const promise = updateProfile({
      path: {
        id: currentUser.id,
      },
      body: {
        full_name: data.full_name,
        employee_id: data.employee_id || undefined,
      },
    })

    toast.promise(promise, {
      loading: 'Updating profile...',
      success: 'Profile updated successfully!',
      error: 'Failed to update profile',
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
        {/* Display-only Role Field */}
        <div className='space-y-2'>
          <FormLabel>Role</FormLabel>
          <div className='flex items-center gap-2'>
            {userType && (
              <Badge variant='outline' className='gap-1.5'>
                {userType.icon && <userType.icon size={14} />}
                {userType.label}
              </Badge>
            )}
          </div>
          <FormDescription>
            Your role is managed by administrators.
          </FormDescription>
        </div>

        {/* Display-only Status Field */}
        <div className='space-y-2'>
          <FormLabel>Status</FormLabel>
          <div className='flex items-center gap-2'>
            <Badge
              variant='outline'
              className={
                currentUser?.status === 'Active'
                  ? 'border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400'
                  : 'border-gray-500/30 bg-gray-500/10 text-gray-700 dark:text-gray-400'
              }
            >
              {currentUser?.status}
            </Badge>
          </div>
          <FormDescription>
            Your account status is managed by administrators.
          </FormDescription>
        </div>

        <FormField
          control={form.control}
          name='full_name'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder='John Doe' {...field} />
              </FormControl>
              <FormDescription>
                This is your display name visible to other users.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type='email'
                  placeholder='john.doe@example.com'
                  {...field}
                  disabled
                  className='cursor-not-allowed opacity-60'
                />
              </FormControl>
              <FormDescription>
                Email cannot be changed. Contact an administrator if needed.
              </FormDescription>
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
              <FormDescription>
                Your unique employee identifier.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type='submit'>Update Profile</Button>
      </form>
    </Form>
  )
}
