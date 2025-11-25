'use client'

import { useState } from 'react'
import { useApi } from '@/api'
import { getRouteApi } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeftRight, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { ServicesTransferStockRequest } from 'client'

const route = getRouteApi('/_authenticated/inventory/items/$id/stock')

const transferSchema = z.object({
  from_location_id: z.string().min(1, 'From location is required'),
  to_location_id: z.string().min(1, 'To location is required'),
  quantity: z.coerce.number().positive('Quantity must be positive'),
  batch_number: z.string().optional(),
  serial_number: z.string().optional(),
  notes: z.string().optional(),
  reference_no: z.string().optional(),
  reference_type: z.string().optional(),
})

type TransferFormValues = z.infer<typeof transferSchema>

export function StockTransfer() {
  const { id } = route.useParams()
  const { useStockTransfer, useLocations, useTotalStock } = useApi()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: locationsData } = useLocations()
  const { data: stockData } = useTotalStock(Number(id))
  const { mutateAsync: transferStock } = useStockTransfer()

  const locations = Array.isArray(locationsData?.data)
    ? locationsData.data
    : []
  const stockByLocation = stockData?.data?.data || {}

  const form = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      from_location_id: '',
      to_location_id: '',
      quantity: 0,
      batch_number: '',
      serial_number: '',
      notes: '',
      reference_no: '',
      reference_type: '',
    },
  })

  const fromLocationId = form.watch('from_location_id')
  const availableStock = fromLocationId
    ? stockByLocation[fromLocationId] || 0
    : 0

  const onSubmit = async (values: TransferFormValues) => {
    if (values.from_location_id === values.to_location_id) {
      toast.error('Cannot transfer to the same location')
      return
    }

    if (values.quantity > availableStock) {
      toast.error('Insufficient stock in source location')
      return
    }

    setIsSubmitting(true)
    try {
      const payload: ServicesTransferStockRequest = {
        item_id: id,
        from_location_id: values.from_location_id,
        to_location_id: values.to_location_id,
        quantity: values.quantity,
        batch_number: values.batch_number || undefined,
        serial_number: values.serial_number || undefined,
        notes: values.notes || undefined,
        reference_no: values.reference_no || undefined,
        reference_type: values.reference_type || undefined,
      }

      await transferStock({
        body: payload,
      })

      toast.success('Stock transferred successfully')
      form.reset()
    } catch (error: any) {
      toast.error(error?.message || 'Failed to transfer stock')
    } finally {
      setIsSubmitting(false)
    }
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
                    <FormLabel>From Location *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select source location' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations
                          .filter(
                            (loc: any) => (stockByLocation[loc.id] || 0) > 0
                          )
                          .map((location: any) => (
                            <SelectItem key={location.id} value={location.id}>
                              {location.name} ({location.code}) - Stock:{' '}
                              {stockByLocation[location.id]}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      {fromLocationId && `Available: ${availableStock}`}
                    </FormDescription>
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
                    <FormLabel>To Location *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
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
            </div>

            {/* Quantity */}
            <FormField
              control={form.control}
              name='quantity'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity *</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Enter quantity to transfer'
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Maximum: {availableStock}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='grid gap-6 md:grid-cols-2'>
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
                    <FormControl>
                      <Input placeholder='e.g., Transfer Order' {...field} />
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
              <Button
                type='button'
                variant='outline'
                onClick={() => form.reset()}
                disabled={isSubmitting}
              >
                Reset
              </Button>
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                )}
                Transfer Stock
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
