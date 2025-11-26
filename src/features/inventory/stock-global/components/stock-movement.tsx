'use client'

import { useEffect } from 'react'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { zModelsTransactionType } from 'client/zod.gen'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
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

export function StockMovement() {
  const { item_id } = route.useSearch()

  const { useStockMovement, useLocations, useItems } = useApi()

  const { data: locationsData } = useLocations()
  const { data: itemsData } = useItems()
  const { mutateAsync: recordMovement } = useStockMovement()

  const locations = Array.isArray(locationsData?.data) ? locationsData.data : []
  const items = Array.isArray(itemsData?.data) ? itemsData.data : []

  // Client-side schema with coercion for form inputs
  const formSchema = z.object({
    item_id: z.string().min(1, 'Item is required'),
    location_id: z.string().min(1, 'Location is required'),
    transaction_type: zModelsTransactionType,
    quantity: z.coerce
      .number()
      .int('Must be a whole number')
      .positive('Must be positive'),
    unit_cost: z.coerce.number().optional(),
    reference_type: z.string().optional(),
    reference_no: z.string().optional(),
    reference_id: z.coerce.number().optional(),
    batch_number: z.string().optional(),
    serial_number: z.string().optional(),
    expiry_date: z.string().optional(),
    notes: z.string().optional(),
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      item_id: item_id || '',
      location_id: '',
      transaction_type: zModelsTransactionType.enum.RECEIPT,
      quantity: 0,
      unit_cost: 0,
      reference_type: '',
      reference_no: '',
      batch_number: '',
      serial_number: '',
      expiry_date: '',
      notes: '',
    },
  })

  // Pre-fill item_id from URL params
  useEffect(() => {
    if (item_id) {
      form.setValue('item_id', item_id)
    }
  }, [item_id, form])

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    await recordMovement({
      body: values,
    })
    form.reset()
  }

  return (
    <Card className='border-2'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          Stock Movement Form
        </CardTitle>
        <CardDescription>
          Record stock movement for a specific item and location.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <div className='grid gap-6 md:grid-cols-2'>
              {/* Transaction Type */}
              <FormField
                control={form.control}
                name='transaction_type'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transaction Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl className='w-full'>
                        <SelectTrigger>
                          <SelectValue placeholder='Select transaction type' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(zModelsTransactionType.enum).map(
                          (type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Location */}
              <FormField
                control={form.control}
                name='location_id'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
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
            </div>

            <div className='grid gap-6 md:grid-cols-2'>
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
                        placeholder='Enter quantity'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Unit Cost */}
              <FormField
                control={form.control}
                name='unit_cost'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit Cost</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        step='0.01'
                        placeholder='Enter unit cost'
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>Cost per unit (optional)</FormDescription>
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
                      <Input placeholder='e.g., PO-001, GRN-123' {...field} />
                    </FormControl>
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
              <Button type='submit'>Submit</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
