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
import { Edit3, Loader2, Plus, Minus } from 'lucide-react'
import { toast } from 'sonner'
import { ServicesAdjustStockRequest, ModelsAdjustmentReason } from 'client'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

const route = getRouteApi('/_authenticated/inventory/items/$id/stock')

const ADJUSTMENT_REASONS: { value: ModelsAdjustmentReason; label: string }[] = [
  { value: 'PHYSICAL_COUNT', label: 'Physical Count' },
  { value: 'DAMAGE', label: 'Damage' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'THEFT', label: 'Theft' },
  { value: 'QUALITY_ISSUE', label: 'Quality Issue' },
  { value: 'DATA_ERROR', label: 'Data Error' },
  { value: 'OBSOLETE', label: 'Obsolete' },
  { value: 'RECONCILIATION', label: 'Reconciliation' },
  { value: 'SHRINKAGE', label: 'Shrinkage' },
  { value: 'OTHER', label: 'Other' },
]

const adjustmentSchema = z.object({
  location_id: z.string().min(1, 'Location is required'),
  adjustment_type: z.enum(['add', 'subtract']),
  quantity: z.coerce.number().positive('Quantity must be positive'),
  reason: z.string().min(1, 'Reason is required'),
  notes: z.string().min(1, 'Notes are required for audit trail'),
  batch_number: z.string().optional(),
  serial_number: z.string().optional(),
  reference_no: z.string().optional(),
  reference_type: z.string().optional(),
})

type AdjustmentFormValues = z.infer<typeof adjustmentSchema>

export function StockAdjustment() {
  const { id } = route.useParams()
  const { useStockAdjustment, useLocations, useTotalStock } = useApi()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: locationsData } = useLocations()
  const { data: stockData } = useTotalStock(Number(id))
  const { mutateAsync: adjustStock } = useStockAdjustment()

  const locations = Array.isArray(locationsData?.data)
    ? locationsData.data
    : []
  const stockByLocation = stockData?.data?.data || {}

  const form = useForm<AdjustmentFormValues>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: {
      location_id: '',
      adjustment_type: 'add',
      quantity: 0,
      reason: '',
      notes: '',
      batch_number: '',
      serial_number: '',
      reference_no: '',
      reference_type: '',
    },
  })

  const locationId = form.watch('location_id')
  const adjustmentType = form.watch('adjustment_type')
  const currentStock = locationId ? stockByLocation[locationId] || 0 : 0

  const onSubmit = async (values: AdjustmentFormValues) => {
    const adjustmentQty =
      values.adjustment_type === 'add' ? values.quantity : -values.quantity

    if (values.adjustment_type === 'subtract' && values.quantity > currentStock) {
      toast.error('Cannot subtract more than current stock')
      return
    }

    setIsSubmitting(true)
    try {
      const payload: ServicesAdjustStockRequest = {
        item_id: id,
        location_id: values.location_id,
        adjustment_qty: adjustmentQty,
        reason: values.reason as ModelsAdjustmentReason,
        notes: values.notes,
        batch_number: values.batch_number || undefined,
        serial_number: values.serial_number || undefined,
        reference_no: values.reference_no || undefined,
        reference_type: values.reference_type || undefined,
      }

      await adjustStock({
        body: payload,
      })

      toast.success('Stock adjusted successfully')
      form.reset()
    } catch (error: any) {
      toast.error(error?.message || 'Failed to adjust stock')
    } finally {
      setIsSubmitting(false)
    }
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

            {/* Adjustment Type */}
            <FormField
              control={form.control}
              name='adjustment_type'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adjustment Type *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className='flex gap-4'
                    >
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='add' id='add' />
                        <Label
                          htmlFor='add'
                          className='flex cursor-pointer items-center gap-2 font-normal'
                        >
                          <Plus className='h-4 w-4 text-green-600' />
                          Add Stock
                        </Label>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='subtract' id='subtract' />
                        <Label
                          htmlFor='subtract'
                          className='flex cursor-pointer items-center gap-2 font-normal'
                        >
                          <Minus className='h-4 w-4 text-red-600' />
                          Subtract Stock
                        </Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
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
                  <FormLabel>Quantity *</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Enter quantity'
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    {adjustmentType === 'subtract' && `Maximum: ${currentStock}`}
                  </FormDescription>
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
                  <FormLabel>Reason *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select reason' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ADJUSTMENT_REASONS.map((reason) => (
                        <SelectItem key={reason.value} value={reason.value}>
                          {reason.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Notes */}
            <FormField
              control={form.control}
              name='notes'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes * (Required for audit trail)</FormLabel>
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
                    <FormControl>
                      <Input placeholder='e.g., Adjustment Order' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                {adjustmentType === 'add' ? 'Add Stock' : 'Subtract Stock'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
