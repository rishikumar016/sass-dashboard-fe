import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { toast } from 'sonner'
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
import { Badge } from '@/components/ui/badge'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Edit3, Plus, Minus, Loader2, AlertCircle } from 'lucide-react'
import { useApi } from '@/api'

const adjustmentSchema = z.object({
  item_id: z.string().uuid('Please select an item'),
  location_id: z.string().uuid('Please select a location'),
  adjustment_qty: z.coerce.number().int('Quantity must be a whole number').refine((val) => val !== 0, {
    message: 'Adjustment quantity cannot be zero',
  }),
  reason: z.enum(
    [
      'PHYSICAL_COUNT',
      'DAMAGE',
      'EXPIRY',
      'SHRINKAGE',
      'THEFT',
      'SYSTEM_ERROR',
      'QUALITY_ISSUE',
      'OTHER',
    ],
    {
      required_error: 'Please select a reason',
    }
  ),
  notes: z.string().min(10, 'Please provide detailed notes (minimum 10 characters)'),
})

type AdjustmentFormValues = z.infer<typeof adjustmentSchema>

const adjustmentReasons = [
  { value: 'PHYSICAL_COUNT', label: 'Physical Count Discrepancy' },
  { value: 'DAMAGE', label: 'Damaged Items' },
  { value: 'EXPIRY', label: 'Expired Items' },
  { value: 'SHRINKAGE', label: 'Shrinkage/Evaporation' },
  { value: 'THEFT', label: 'Theft/Loss' },
  { value: 'SYSTEM_ERROR', label: 'System Error Correction' },
  { value: 'QUALITY_ISSUE', label: 'Quality Issue' },
  { value: 'OTHER', label: 'Other' },
]

export function StockAdjustment() {
  const api = useApi()
  const queryClient = useQueryClient()
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'subtract'>('add')

  const form = useForm<AdjustmentFormValues>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: {
      adjustment_qty: 1,
      notes: '',
    },
  })

  // Fetch items
  const { data: itemsData } = useQuery({
    queryKey: ['inventory-items'],
    queryFn: async () => {
      const response = await api.GET('/inventory/items', {
        params: { query: { active: true, page: 1, page_size: 100 } },
      })
      return response.data
    },
  })

  // Fetch locations
  const { data: locationsData } = useQuery({
    queryKey: ['inventory-locations'],
    queryFn: async () => {
      const response = await api.GET('/inventory/locations', {
        params: { query: { active: true, page: 1, page_size: 100 } },
      })
      return response.data
    },
  })

  // Fetch current stock
  const { data: stockData } = useQuery({
    queryKey: ['current-stock', selectedItem, selectedLocation],
    queryFn: async () => {
      if (!selectedItem || !selectedLocation) return null
      const response = await api.GET('/inventory/stock/current', {
        params: {
          query: {
            item_id: selectedItem,
            location_id: selectedLocation,
          },
        },
      })
      return response.data
    },
    enabled: !!selectedItem && !!selectedLocation,
  })

  // Adjustment mutation
  const adjustmentMutation = useMutation({
    mutationFn: async (values: AdjustmentFormValues) => {
      const adjustedQty = adjustmentType === 'subtract' ? -Math.abs(values.adjustment_qty) : Math.abs(values.adjustment_qty)
      
      const response = await api.POST('/inventory/stock/adjustment', {
        body: {
          ...values,
          adjustment_qty: adjustedQty,
        },
      })
      return response.data
    },
    onSuccess: () => {
      toast.success('Stock adjusted successfully')
      form.reset()
      setSelectedItem(null)
      setSelectedLocation(null)
      queryClient.invalidateQueries({ queryKey: ['current-stock'] })
      queryClient.invalidateQueries({ queryKey: ['stock-history'] })
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to adjust stock')
    },
  })

  const onSubmit = (values: AdjustmentFormValues) => {
    adjustmentMutation.mutate(values)
  }

  const items = itemsData?.data || []
  const locations = locationsData?.data || []
  const currentStock = stockData?.data?.quantity || 0
  const adjustmentQty = form.watch('adjustment_qty')
  const newStock = adjustmentType === 'add' 
    ? currentStock + (adjustmentQty || 0)
    : currentStock - (adjustmentQty || 0)

  return (
    <Card className='border-2'>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle className='flex items-center gap-2'>
              <Edit3 className='h-5 w-5' />
              Stock Adjustment
            </CardTitle>
            <p className='text-sm text-muted-foreground'>
              Correct stock levels with documented reasons
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            {/* Adjustment Type Selection */}
            <div className='rounded-lg border-2 bg-muted/30 p-4'>
              <h3 className='mb-3 font-semibold'>Adjustment Type</h3>
              <RadioGroup
                value={adjustmentType}
                onValueChange={(value: 'add' | 'subtract') => setAdjustmentType(value)}
                className='grid grid-cols-2 gap-4'
              >
                <div>
                  <RadioGroupItem
                    value='add'
                    id='add'
                    className='peer sr-only'
                  />
                  <label
                    htmlFor='add'
                    className='flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed p-4 transition-all hover:bg-background peer-data-[state=checked]:border-green-500 peer-data-[state=checked]:bg-green-500/10'
                  >
                    <Plus className='h-5 w-5 text-green-600' />
                    <div>
                      <p className='font-medium'>Add Stock</p>
                      <p className='text-xs text-muted-foreground'>
                        Increase inventory levels
                      </p>
                    </div>
                  </label>
                </div>
                <div>
                  <RadioGroupItem
                    value='subtract'
                    id='subtract'
                    className='peer sr-only'
                  />
                  <label
                    htmlFor='subtract'
                    className='flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed p-4 transition-all hover:bg-background peer-data-[state=checked]:border-red-500 peer-data-[state=checked]:bg-red-500/10'
                  >
                    <Minus className='h-5 w-5 text-red-600' />
                    <div>
                      <p className='font-medium'>Subtract Stock</p>
                      <p className='text-xs text-muted-foreground'>
                        Decrease inventory levels
                      </p>
                    </div>
                  </label>
                </div>
              </RadioGroup>
            </div>

            <div className='grid gap-6 md:grid-cols-2'>
              <FormField
                control={form.control}
                name='item_id'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value)
                        setSelectedItem(value)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select item' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {items.map((item: any) => (
                          <SelectItem key={item.id} value={item.id}>
                            <div className='flex flex-col'>
                              <span className='font-medium'>{item.name}</span>
                              <span className='text-xs text-muted-foreground'>
                                SKU: {item.sku}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='location_id'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value)
                        setSelectedLocation(value)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select location' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations.map((location: any) => (
                          <SelectItem key={location.id} value={location.id}>
                            <div className='flex items-center gap-2'>
                              <span>{location.name}</span>
                              <Badge variant='outline' className='text-xs'>
                                {location.code}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {selectedItem && selectedLocation && (
              <div className='grid gap-4 rounded-lg border-2 bg-muted/30 p-4 md:grid-cols-3'>
                <div>
                  <p className='text-sm text-muted-foreground'>Current Stock</p>
                  <p className='text-2xl font-bold'>{currentStock}</p>
                </div>
                <div>
                  <p className='text-sm text-muted-foreground'>Adjustment</p>
                  <p className={`text-2xl font-bold ${adjustmentType === 'add' ? 'text-green-600' : 'text-red-600'}`}>
                    {adjustmentType === 'add' ? '+' : '-'}{adjustmentQty || 0}
                  </p>
                </div>
                <div>
                  <p className='text-sm text-muted-foreground'>New Stock</p>
                  <p className='text-2xl font-bold'>{newStock}</p>
                  {newStock < 0 && (
                    <div className='mt-1 flex items-center gap-1 text-xs text-red-600'>
                      <AlertCircle className='h-3 w-3' />
                      <span>Cannot be negative</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <FormField
              control={form.control}
              name='adjustment_qty'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adjustment Quantity</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Enter quantity'
                      {...field}
                      min={1}
                    />
                  </FormControl>
                  <FormDescription>
                    Enter the quantity to {adjustmentType === 'add' ? 'add to' : 'subtract from'} current stock
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='reason'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for Adjustment</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select reason' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {adjustmentReasons.map((reason) => (
                        <SelectItem key={reason.value} value={reason.value}>
                          {reason.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Select the reason for this stock adjustment
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='notes'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Detailed Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Provide detailed explanation for this adjustment...'
                      className='resize-none'
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Detailed notes are required for audit purposes (minimum 10 characters)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='flex justify-end gap-3'>
              <Button
                type='button'
                variant='outline'
                onClick={() => {
                  form.reset()
                  setSelectedItem(null)
                  setSelectedLocation(null)
                }}
              >
                Reset
              </Button>
              <Button 
                type='submit' 
                disabled={adjustmentMutation.isPending || newStock < 0}
                variant={adjustmentType === 'add' ? 'default' : 'destructive'}
              >
                {adjustmentMutation.isPending && (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                )}
                {adjustmentType === 'add' ? <Plus className='mr-2 h-4 w-4' /> : <Minus className='mr-2 h-4 w-4' />}
                {adjustmentType === 'add' ? 'Add Stock' : 'Subtract Stock'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
