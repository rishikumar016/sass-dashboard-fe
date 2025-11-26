'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { zServicesTransferStockRequest } from 'client/zod.gen'
import { ArrowLeftRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

export function StockTransfer() {
  const { item_id } = route.useSearch()

  const { useStockTransfer, useLocations, useItems } = useApi()

  const { data: locationsData } = useLocations()
  const { data: itemsData } = useItems()
  const { mutateAsync: transferStock } = useStockTransfer()

  const locations = Array.isArray(locationsData?.data) ? locationsData.data : []
  const items = Array.isArray(itemsData?.data) ? itemsData.data : []
  // Client-side schema with coercion for form inputs
  const formSchema = z.object({
    from_location_id: z.string().min(1, 'From location is required'),
    to_location_id: z.string().min(1, 'To location is required'),
    item_id: z.string().min(1, 'Item is required'),
    quantity: z.coerce
      .number()
      .int('Must be a whole number')
      .positive('Must be positive'),
    batch_number: z.string().optional(),
    serial_number: z.string().optional(),
    expiry_date: z.string().optional(),
    reference_type: z.string().optional(),
    reference_no: z.string().optional(),
    reference_id: z.coerce.number().optional(),
    notes: z.string().optional(),
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      from_location_id: '',
      to_location_id: '',
      item_id: item_id || '',
      quantity: 0,
      batch_number: '',
      serial_number: '',
      expiry_date: '',
      notes: '',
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

  // Watch the from location id
  const fromLocationId = form.watch('from_location_id')
  const toLocationId = form.watch('to_location_id')

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    await transferStock({
      body: values,
    })
    form.reset()
  }

  return (
    <Card className='border-2'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <ArrowLeftRight className='h-5 w-5' />
          Transfer Stock Between Locations
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <div className='grid gap-6 md:grid-cols-2'>
              {/* From Location */}
              <FormField
                control={form.control}
                name='from_location_id'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From Location</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select source location' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations.map((location: any) => (
                          <SelectItem
                            key={location.id}
                            value={location.id}
                            disabled={location.id === toLocationId}
                          >
                            {location.name} ({location.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* To Location */}
              <FormField
                control={form.control}
                name='to_location_id'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>To Location</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select destination location' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations.map((location: any) => (
                          <SelectItem
                            key={location.id}
                            value={location.id}
                            disabled={location.id === fromLocationId}
                          >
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
                name='quantity'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        placeholder='Enter quantity to transfer'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid gap-6 md:grid-cols-2'>
              {/* Batch Number */}
              <FormField
                control={form.control}
                name='batch_number'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Batch Number</FormLabel>
                    <FormControl>
                      <Input placeholder='Batch Number' {...field} />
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
                      <Input placeholder='Serial Number' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid gap-6 md:grid-cols-2'>
              {/* Reference Number */}
              <FormField
                control={form.control}
                name='reference_no'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference Number</FormLabel>
                    <FormControl>
                      <Input placeholder='e.g., TR-001' {...field} />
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
            </div>

            {/* Notes */}
            <FormField
              control={form.control}
              name='notes'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Add any additional notes...'
                      className='resize-none'
                      rows={3}
                      {...field}
                    />
                  </FormControl>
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
              <Button type='submit'>Transfer Stock</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
