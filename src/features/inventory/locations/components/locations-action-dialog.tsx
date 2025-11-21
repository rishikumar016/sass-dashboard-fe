'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/api'
import {
  ServicesCreateLocationRequest,
  ServicesUpdateLocationRequest,
} from '@varaha-erp/typescript-sdk'
import { ModelsLocation } from '@varaha-erp/typescript-sdk'
import '@varaha-erp/typescript-sdk/zod.gen'
import {
  zServicesCreateLocationRequest,
  zServicesUpdateLocationRequest,
} from '@varaha-erp/typescript-sdk/zod.gen'
import { Building2 } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogContent,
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

type LocationsActionDialogProps = {
  dialogId?: string
  dialogData?: {
    location?: ModelsLocation
    mode?: 'add' | 'edit'
  }
}

const LOCATION_TYPES = [
  'Warehouse',
  'Storage Room',
  'Shelf',
  'Bin',
  'Rack',
  'Cold Storage',
  'Outdoor Storage',
  'Other',
] as const

// CODE SHOULD MATCH THIS PATTERN "WH-A-001 or WH-001"
const CODE_PATTERN = /^[A-Z]{1,}-[A-Z]{1,}-\d{2,4}$|^[A-Z]{1,}-\d{2,4}$/

const ExtendedServicesCreateLocationRequest =
  zServicesCreateLocationRequest.extend({
    type: z
      .string()
      .refine(
        (val) =>
          LOCATION_TYPES.includes(val as (typeof LOCATION_TYPES)[number]),
        {
          message: 'Please select a valid location type',
        }
      ),
    code: z
      .string()
      .min(3)
      .regex(
        CODE_PATTERN,
        'Code must match the pattern "WH-A-001" or "WH-001"'
      ),
  })

export function LocationsActionDialog({
  dialogId,
  dialogData,
}: LocationsActionDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const currentRow = dialogData?.location
  const mode = dialogData?.mode || 'add'

  const isEdit = mode === 'edit' && !!currentRow
  const { useCreateLocation, useUpdateLocation } = useApi()

  const { mutateAsync: createLocation } = useCreateLocation()
  const { mutateAsync: updateLocation } = useUpdateLocation()

  // Get location data from ModelsLocation type
  const getLocationData = ():
    | ServicesCreateLocationRequest
    | ServicesUpdateLocationRequest => {
    if (!isEdit || !currentRow) {
      return {
        name: '',
        code: '',
        type: '',
        address: '',
        capacity: undefined,
        description: '',
      }
    }

    return {
      name: currentRow?.name || '',
      code: currentRow?.code || '',
      type: currentRow?.type || '',
      address: currentRow?.address || '',
      capacity: currentRow?.capacity,
      description: currentRow?.description || '',
      is_active: currentRow?.is_active ?? true,
    }
  }

  const form = useForm<
    ServicesCreateLocationRequest | ServicesUpdateLocationRequest
  >({
    resolver: zodResolver(
      isEdit
        ? zServicesUpdateLocationRequest
        : ExtendedServicesCreateLocationRequest
    ),
    defaultValues: getLocationData(),
  })

  // Update form values when location data changes (for edit mode)
  useEffect(() => {
    if (isEdit && currentRow) {
      const locationData = getLocationData()
      form.reset(locationData)
    }
  }, [isEdit, currentRow, form])

  const onSubmit = async (
    values: ServicesCreateLocationRequest | ServicesUpdateLocationRequest
  ) => {
    // Close dialog immediately
    form.reset()
    closeDialog()

    if (isEdit && currentRow) {
      await updateLocation({
        path: {
          id: currentRow?.id || '',
        },
        body: values,
      })
    } else {
      await createLocation({
        body: values as ServicesCreateLocationRequest,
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
            {isEdit ? 'Edit Location' : 'Add New Location'}
          </DialogTitle>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-1'>
          <Form {...form}>
            <form
              id='location-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-6'
            >
              {/* Basic Information Section */}
              <div className='space-y-4'>
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Location Information
                </h3>

                <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='name'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder='Warehouse A - Section 1'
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
                        <FormLabel>Code</FormLabel>
                        <FormControl>
                          <Input
                            placeholder='WH-A-01'
                            autoComplete='off'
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

                <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='type'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value ?? undefined}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select location type' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {LOCATION_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {isEdit && (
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
                  )}
                </div>
              </div>

              {/* Address Section */}
              <div className='space-y-4'>
                <FormField
                  control={form.control}
                  name='address'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Address
                        <span className='text-muted-foreground ml-1 text-xs'>
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder='123 Industrial Park, Bay 5'
                          autoComplete='street-address'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Capacity Section */}
              <div className='space-y-4'>
                <FormField
                  control={form.control}
                  name='capacity'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Capacity
                        <span className='text-muted-foreground ml-1 text-xs'>
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type='number'
                          step='1'
                          placeholder='1000'
                          value={field.value ?? ''}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value
                                ? parseInt(e.target.value)
                                : undefined
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Description Section */}
              <div className='space-y-4'>
                <FormField
                  control={form.control}
                  name='description'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Description
                        <span className='text-muted-foreground ml-1 text-xs'>
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Main warehouse section'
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
            </form>
          </Form>
        </div>

        <DialogFooter className='gap-2'>
          <Button type='button' variant='outline' onClick={handleCancel}>
            Cancel
          </Button>
          <Button type='submit' form='location-form'>
            {isEdit ? 'Update Location' : 'Create Location'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
