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
import { ArrowDownCircle, ArrowUpCircle, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { ServicesStockMovementRequest, ModelsTransactionType } from 'client'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

const route = getRouteApi('/_authenticated/inventory/items/$id/stock')

const REFERENCE_TYPES = [
  'OPENING_BALANCE',
  'PURCHASE_ORDER',
  'GOODS_RECEIPT',
  'SALES_ORDER',
  'PRODUCTION_ORDER',
  'WORK_ORDER',
  'OTHER',
] as const

const movementSchema = z.object({
  location_id: z.string().min(1, 'Location is required'),
  transaction_type: z.enum(['RECEIPT', 'ISSUE']),
  quantity: z.coerce.number().positive('Quantity must be positive'),
  unit_cost: z.coerce.number().nonnegative('Unit cost must be non-negative').optional(),
  reference_type: z.string().optional(),
  reference_no: z.string().optional(),
  batch_number: z.string().optional(),
  serial_number: z.string().optional(),
  notes: z.string().optional(),
})

type MovementFormValues = z.infer<typeof movementSchema>

export function StockMovement() {
  const { id } = route.useParams()
  const { useStockMovement, useLocations, useTotalStock } = useApi()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: locationsData } = useLocations()
  const { data: stockData } = useTotalStock(Number(id))
  const { mutateAsync: recordMovement } = useStockMovement()

  const locations = Array.isArray(locationsData?.data)
    ? locationsData.data
    : []
  const stockByLocation = stockData?.data?.data || {}

  const form = useForm<MovementFormValues>({
    resolver: zodResolver(movementSchema),
    defaultValues: {
      location_id: '',
      transaction_type: 'RECEIPT',
      quantity: 0,
      unit_cost: 0,
      reference_type: '',
      reference_no: '',
      batch_number: '',
      serial_number: '',
      notes: '',
    },
  })

  const locationId = form.watch('location_id')
  const transactionType = form.watch('transaction_type')
  const currentStock = locationId ? stockByLocation[locationId] || 0 : 0

  const onSubmit = async (values: MovementFormValues) => {
    if (values.transaction_type === 'ISSUE' && values.quantity > currentStock) {
      toast.error('Cannot issue more than current stock')
      return
    }

    setIsSubmitting(true)
    try {
      const payload: ServicesStockMovementRequest = {
        item_id: id,
        location_id: values.location_id,
        transaction_type: values.transaction_type as ModelsTransactionType,
        quantity: values.quantity,
        unit_cost: values.unit_cost || undefined,
        reference_type: values.reference_type || undefined,
        reference_no: values.reference_no || undefined,
        batch_number: values.batch_number || undefined,
        serial_number: values.serial_number || undefined,
        notes: values.notes || undefined,
      }

      await recordMovement({
        body: payload,
      })

      toast.success(
        `Stock ${values.transaction_type.toLowerCase()} recorded successfully`
      )
      form.reset()
    } catch (error: any) {
      toast.error(error?.message || 'Failed to record stock movement')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className='border-2'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          {transactionType === 'RECEIPT' ? (
            <ArrowDownCircle className='h-5 w-5 text-green-600' />
          ) : (
            <ArrowUpCircle className='h-5 w-5 text-red-600' />
          )}
          Stock Movement (Receipt/Issue)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            {/* Transaction Type */}
            <FormField
              control={form.control}
              name='transaction_type'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transaction Type *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className='flex gap-4'
                    >
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='RECEIPT' id='receipt' />
                        <Label
                          htmlFor='receipt'
                          className='flex cursor-pointer items-center gap-2 font-normal'
                        >
                          <ArrowDownCircle className='h-4 w-4 text-green-600' />
                          Receipt (Add Stock)
                        </Label>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='ISSUE' id='issue' />
                        <Label
                          htmlFor='issue'
                          className='flex cursor-pointer items-center gap-2 font-normal'
                        >
                          <ArrowUpCircle className='h-4 w-4 text-red-600' />
                          Issue (Remove Stock)
                        </Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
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
                  <FormLabel>Location *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select location' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {locations.map((location: any) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.name} ({location.code}) - Stock:{' '}
                          {stockByLocation[location.id] || 0}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {locationId && `Current stock: ${currentStock}`}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='grid gap-6 md:grid-cols-2'>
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
                        placeholder='Enter quantity'
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {transactionType === 'ISSUE' && `Maximum: ${currentStock}`}
                    </FormDescription>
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
                    <FormDescription>
                      Cost per unit (optional)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid gap-6 md:grid-cols-2'>
              {/* Reference Type */}
              <FormField
                control={form.control}
                name='reference_type'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reference Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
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
                {transactionType === 'RECEIPT'
                  ? 'Record Receipt'
                  : 'Record Issue'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
