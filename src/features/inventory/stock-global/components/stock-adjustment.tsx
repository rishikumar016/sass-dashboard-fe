'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import {
  zModelsAdjustmentReason,
  zServicesAdjustStockRequest,
} from 'client/zod.gen'
import { Edit3 } from 'lucide-react'
import { F } from 'node_modules/@faker-js/faker/dist/airline-DF6RqYmq'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DateInput } from '@/components/ui/date-input'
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

const route = getRouteApi('/_authenticated/inventory/stock')

const REFERENCE_TYPES = [
  'OPENING_BALANCE',
  'PURCHASE_ORDER',
  'GOODS_RECEIPT',
  'SALES_ORDER',
  'PRODUCTION_ORDER',
  'WORK_ORDER',
  'OTHER',
] as const

export function StockAdjustment() {
  const { item_id } = route.useSearch()

  const { useStockAdjustment, useLocations, useItems } = useApi()

  const { data: locationsData } = useLocations()
  const { data: itemsData } = useItems()

  const { mutateAsync: adjustStock } = useStockAdjustment()

  const locations = Array.isArray(locationsData?.data) ? locationsData.data : []
  const items = Array.isArray(itemsData?.data) ? itemsData.data : []

  // Client-side schema with coercion for form inputs
  const formSchema = z.object({
    item_id: z.string().min(1, 'Item is required'),
    location_id: z.string().min(1, 'Location is required'),
    adjustment_qty: z.coerce.number().int('Must be a whole number'),
    reason: zModelsAdjustmentReason,
    notes: z.string().min(1, 'Notes are required'),
    batch_number: z.string().optional(),
    serial_number: z.string().optional(),
    expiry_date: z.string().optional(),
    reference_no: z.string().optional(),
    reference_type: z.string().optional(),
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      item_id: item_id || '',
      location_id: '',
      adjustment_qty: 0,
      reason: zModelsAdjustmentReason.enum.PHYSICAL_COUNT,
      notes: '',
      batch_number: '',
      serial_number: '',
      expiry_date: '',
      reference_no: '',
      reference_type: '',
    },
  })

  // Pre-fill item_id from URL params
  useEffect(() => {
    if (item_id) {
      form.setValue('item_id', item_id)
    }
  }, [item_id, form])

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log(values)
    await adjustStock({
      body: values,
    })
    form.reset()
  }

  return (
    <Card className='border-2'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Edit3 className='h-5 w-5' />
          Stock Adjustment
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <div className='grid gap-6 md:grid-cols-2'>
              {/* Location */}
              <FormField
                control={form.control}
                name='location_id'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select location' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations.map((location: any) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.name} ({location.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Item */}
              <FormField
                control={form.control}
                name='item_id'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select item' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {items.map((item: any) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name} ({item.sku})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Quantity */}
              <FormField
                control={form.control}
                name='adjustment_qty'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <div className='flex items-center gap-2'>
                        <Button
                          type='button'
                          variant='outline'
                          size='icon'
                          onClick={() => {
                            const currentValue = Number(field.value) || 0
                            field.onChange(currentValue - 1)
                          }}
                        >
                          -
                        </Button>
                        <Input
                          type='number'
                          placeholder='Enter quantity'
                          className='text-center'
                          {...field}
                        />
                        <Button
                          type='button'
                          variant='outline'
                          size='icon'
                          onClick={() => {
                            const currentValue = Number(field.value) || 0
                            field.onChange(currentValue + 1)
                          }}
                        >
                          +
                        </Button>
                      </div>
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reason */}
              <FormField
                control={form.control}
                name='reason'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select reason' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {zModelsAdjustmentReason.options.map((reason) => (
                          <SelectItem key={reason} value={reason}>
                            {reason}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Batch Number */}
              <FormField
                control={form.control}
                name='batch_number'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Batch Number</FormLabel>
                    <FormControl>
                      <Input placeholder='Optional' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Serial Number */}
              <FormField
                control={form.control}
                name='serial_number'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Serial Number</FormLabel>
                    <FormControl>
                      <Input placeholder='Optional' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reference Number */}
              <FormField
                control={form.control}
                name='reference_no'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference Number</FormLabel>
                    <FormControl>
                      <Input placeholder='e.g., ADJ-001' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reference Type */}
              <FormField
                control={form.control}
                name='reference_type'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select reference type' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {REFERENCE_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type.replace(/_/g, ' ')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Expiry Date */}
              <FormField
                control={form.control}
                name='expiry_date'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry Date</FormLabel>
                    <FormControl>
                      <DateInput
                        value={field.value}
                        onChange={(date) => {
                          // Convert Date to ISO 8601 string for API
                          field.onChange(date ? date.toISOString() : '')
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Notes */}
            <FormField
              control={form.control}
              name='notes'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Notes
                    <span className='text-muted-foreground ml-1 text-xs'>
                      (Required for audit trail)
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Provide detailed explanation for this adjustment...'
                      className='resize-none'
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Explain why this adjustment is being made
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='flex justify-end gap-3'>
              <Button
                type='button'
                variant='outline'
                onClick={() => form.reset()}
              >
                Reset
              </Button>
              <Button type='submit'>Adjust Stock</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
