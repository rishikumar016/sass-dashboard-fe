import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import { StepConfig, StepperForm } from './stepper-form'

// Example 1: User Registration Form (3 steps)
const userRegistrationSchema = z
  .object({
    // Step 1: Personal Info
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),

    // Step 2: Account Details
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),

    // Step 3: Additional Info (optional)
    bio: z.string().optional(),
    website: z.string().url().optional().or(z.literal('')),
    role: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type UserRegistrationForm = z.infer<typeof userRegistrationSchema>

export function UserRegistrationExample() {
  const form = useForm<UserRegistrationForm>({
    resolver: zodResolver(userRegistrationSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
      bio: '',
      website: '',
      role: '',
    },
  })

  const steps: StepConfig<UserRegistrationForm>[] = [
    {
      id: 'personal-info',
      title: 'Personal Info',
      description: 'Your basic information',
      fields: ['firstName', 'lastName', 'email'],
      content: (form) => (
        <>
          <FormField
            control={form.control}
            name='firstName'
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input placeholder='John' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='lastName'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder='Doe' {...field} />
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
                  <Input
                    type='email'
                    placeholder='john@example.com'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      ),
    },
    {
      id: 'account-details',
      title: 'Account',
      description: 'Create your account',
      fields: ['username', 'password', 'confirmPassword'],
      content: (form) => (
        <>
          <FormField
            control={form.control}
            name='username'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <Input placeholder='johndoe' {...field} />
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
                  <Input type='password' {...field} />
                </FormControl>
                <FormDescription>Must be at least 8 characters</FormDescription>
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
                  <Input type='password' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      ),
    },
    {
      id: 'additional-info',
      title: 'Additional',
      description: 'Tell us more about yourself',
      fields: ['bio', 'website', 'role'],
      optional: true,
      content: (form) => (
        <>
          <FormField
            control={form.control}
            name='bio'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bio</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Tell us about yourself...'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='website'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Website</FormLabel>
                <FormControl>
                  <Input placeholder='https://example.com' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='role'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder='Select your role' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value='developer'>Developer</SelectItem>
                    <SelectItem value='designer'>Designer</SelectItem>
                    <SelectItem value='manager'>Manager</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      ),
    },
  ]

  const onSubmit = (data: UserRegistrationForm) => {
    console.log('Form submitted with complete data:', data)
  }

  return (
    <div className='mx-auto w-full max-w-[1200px] p-6'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold'>User Registration</h1>
        <p className='text-muted-foreground'>
          Complete all steps to create your account
        </p>
      </div>

      <Form {...form}>
        <StepperForm
          form={form}
          steps={steps}
          onSubmit={onSubmit}
          submitLabel='Create Account'
          allowStepNavigation={true}
          initialData={{
            firstName: 'Rajiv Ranjan Jha',
            lastName: '',
            email: '',
            username: '',
            password: '',
            confirmPassword: '',
            bio: '',
            website: '',
            role: '',
          }}
        />
      </Form>
    </div>
  )
}

// Example 2: Simple 2-Step Form
const simpleSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type SimpleForm = z.infer<typeof simpleSchema>

export function SimpleStepperExample() {
  const form = useForm<SimpleForm>({
    resolver: zodResolver(simpleSchema),
    defaultValues: {
      name: '',
      email: '',
      message: '',
    },
  })

  const steps: StepConfig<SimpleForm>[] = [
    {
      id: 'contact',
      title: 'Contact',
      fields: ['name', 'email'],
      content: (form) => (
        <>
          <FormField
            control={form.control}
            name='name'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input {...field} />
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
                  <Input type='email' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      ),
    },
    {
      id: 'message',
      title: 'Message',
      fields: ['message'],
      content: (form) => (
        <FormField
          control={form.control}
          name='message'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message</FormLabel>
              <FormControl>
                <Textarea rows={5} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ),
    },
  ]

  return (
    <div className='mx-auto max-w-2xl p-6'>
      <Form {...form}>
        <StepperForm
          form={form}
          steps={steps}
          onSubmit={(data) => console.log(data)}
        />
      </Form>
    </div>
  )
}

// Example 3: 5-Step Complex Form
const complexSchema = z.object({
  step1Field: z.string().min(1),
  step2Field: z.string().min(1),
  step3Field: z.string().min(1),
  step4Field: z.string().min(1),
  step5Field: z.string().min(1),
})

export function ComplexStepperExample() {
  const form = useForm({
    resolver: zodResolver(complexSchema),
  })

  const steps: StepConfig<z.infer<typeof complexSchema>>[] = [
    {
      id: 'step1',
      title: 'Step 1',
      fields: ['step1Field'],
      content: (form) => (
        <FormField
          control={form.control}
          name='step1Field'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Step 1 Field</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ),
    },
    {
      id: 'step2',
      title: 'Step 2',
      fields: ['step2Field'],
      content: (form) => (
        <FormField
          control={form.control}
          name='step2Field'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Step 2 Field</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ),
    },
    {
      id: 'step3',
      title: 'Step 3',
      fields: ['step3Field'],
      content: (form) => (
        <FormField
          control={form.control}
          name='step3Field'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Step 3 Field</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ),
    },
    {
      id: 'step4',
      title: 'Step 4',
      fields: ['step4Field'],
      content: (form) => (
        <FormField
          control={form.control}
          name='step4Field'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Step 4 Field</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ),
    },
    {
      id: 'step5',
      title: 'Step 5',
      fields: ['step5Field'],
      content: (form) => (
        <FormField
          control={form.control}
          name='step5Field'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Step 5 Field</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ),
    },
  ]

  return (
    <div className='mx-auto max-w-2xl p-6'>
      <Form {...form}>
        <StepperForm
          form={form}
          steps={steps}
          onSubmit={(data) => console.log(data)}
        />
      </Form>
    </div>
  )
}

export function StepperFormExamplesShowcase() {
  return (
    <Accordion type='single' collapsible defaultValue='user'>
      <AccordionItem value='user'>
        <AccordionTrigger>User Registration Form</AccordionTrigger>
        <AccordionContent>
          <UserRegistrationExample />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value='simple'>
        <AccordionTrigger>Simple Two-Step Form</AccordionTrigger>
        <AccordionContent>
          <SimpleStepperExample />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value='complex'>
        <AccordionTrigger>Complex Five-Step Form</AccordionTrigger>
        <AccordionContent>
          <ComplexStepperExample />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
