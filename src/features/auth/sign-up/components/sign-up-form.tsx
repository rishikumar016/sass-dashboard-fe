import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { zServicesRegisterRequest } from '@varaha-erp/typescript-sdk/zod.gen'
import { toast } from 'sonner'
import { IconFacebook, IconGithub } from '@/assets/brand-icons'
import { useSignUp } from '@/api/mutations/register-mutation'
import { useAuthStore } from '@/stores/auth-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/password-input'

// const formSchema = z
//   .object({
//     full_name: z
//       .string()
//       .min(2, 'Full name must be at least 2 characters')
//       .max(255, 'Full name must be at most 255 characters'),
//     email: z.email({
//       error: (iss) =>
//         iss.input === '' ? 'Please enter your email' : undefined,
//     }),
//     password: z
//       .string()
//       .min(1, 'Please enter your password')
//       .min(8, 'Password must be at least 8 characters long'),
//     confirmPassword: z.string().min(1, 'Please confirm your password'),
//     employee_id: z.string().optional().or(z.literal('')),
//     department_id: z
//       .string()
//       .uuid('Department ID must be a valid UUID')
//       .optional()
//       .or(z.literal('')),
//   })
//   .refine((data) => data.password === data.confirmPassword, {
//     message: "Passwords don't match.",
//     path: ['confirmPassword'],
//   })

const formSchema = zServicesRegisterRequest
  .extend({
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  })

export function SignUpForm({
  className,
  ...props
}: React.HTMLAttributes<HTMLFormElement>) {
  const navigate = useNavigate()

  const { mutateAsync: register, isPending } = useSignUp()

  const { auth } = useAuthStore()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: undefined,
      email: undefined,
      password: undefined,
      confirmPassword: undefined,
      employee_id: undefined,
      department_id: undefined,
    },
  })

  async function onSubmit(data: z.infer<typeof formSchema>) {

    
    const { data: response } = await register({
      full_name: data.full_name,
      email: data.email,
      password: data.password,
      employee_id: data.employee_id ?? undefined,
      department_id: data.department_id ?? undefined,
    })

    auth.setAccessToken(response?.access_token!)
    auth.setRefreshToken(response?.refresh_token!)
    auth.setExpiresAt(response?.expires_at!)

    navigate({ to: '/', replace: true })
    toast.success(`Welcome, ${data.email}!`)
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('grid gap-3', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='full_name'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full name</FormLabel>
              <FormControl>
                <Input placeholder='John Doe' {...field} />
              </FormControl>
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
                <Input placeholder='name@example.com' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <PasswordInput placeholder='********' {...field} />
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
                <PasswordInput placeholder='********' {...field} />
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
              <FormLabel>Employee ID (optional)</FormLabel>
              <FormControl>
                <Input placeholder='EMP0001' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='department_id'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Department ID (UUID, optional)</FormLabel>
              <FormControl>
                <Input
                  placeholder='550e8400-e29b-41d4-a716-446655440000'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button className='mt-2' disabled={isPending}>
          Create Account
        </Button>

        {/* <div className='relative my-2'>
          <div className='absolute inset-0 flex items-center'>
            <span className='w-full border-t' />
          </div>
          <div className='relative flex justify-center text-xs uppercase'>
            <span className='bg-background text-muted-foreground px-2'>
              Or continue with
            </span>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-2'>
          <Button
            variant='outline'
            className='w-full'
            type='button'
            disabled={isPending}
          >
            <IconGithub className='h-4 w-4' /> GitHub
          </Button>
          <Button
            variant='outline'
            className='w-full'
            type='button'
            disabled={isPending}
          >
            <IconFacebook className='h-4 w-4' /> Facebook
          </Button>
        </div> */}
      </form>
    </Form>
  )
}
