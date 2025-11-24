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
import { Separator } from '@/components/ui/separator'
import { ArrowRight, Package, MapPin, Loader2 } from 'lucide-react'
import { useApi } from '@/api'

const transferSchema = z.object({
  item_id: z.string().uuid('Please select an item'),
  from_location_id: z.string().uuid('Please select source location'),
  to_location_id: z.string().uuid('Please select destination location'),
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
  reference_type: z.string().optional(),
  reference_id: z.string().optional(),
  reference_no: z.string().optional(),
  batch_number: z.string().optional(),
  serial_number: z.string().optional(),
  notes: z.string().optional(),
})

type TransferFormValues = z.infer<typeof transferSchema>

export function StockTransfer() {
  const api = useApi()
  const queryClient = useQueryClient()
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [fromLocation, setFromLocation] = useState<string | null>(null)

  const form = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      quantity: 1,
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
    queryKey: ['current-stock', selectedItem, fromLocation],
    queryFn: async () => {
      if (!selectedItem || !fromLocation) return null
      const response = await api.GET('/inventory/stock/current', {
        params: {
          query: {
            item_id: selectedItem,
            location_id: fromLocation,
          },
        },
      })
      return response.data
    },
    enabled: !!selectedItem && !!fromLocation,
  })

  // Transfer mutation
  const transferMutation = useMutation({
    mutationFn: async (values: TransferFormValues) => {
      const response = await api.POST('/inventory/stock/transfer', {
        body: values,
      })
      return response.data
    },
    onSuccess: () => {
      toast.success('Stock transferred successfully')
      form.reset()
      setSelectedItem(null)
      setFromLocation(null)
      queryClient.invalidateQueries({ queryKey: ['current-stock'] })
      queryClient.invalidateQueries({ queryKey: ['stock-history'] })
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to transfer stock')
    },
  })

  const onSubmit = (values: TransferFormValues) => {
    if (values.from_location_id === values.to_location_id) {
      toast.error('Source and destination locations cannot be the same')
      return
    }
    transferMutation.mutate(values)
  }

  const items = itemsData?.data || []
  const locations = locationsData?.data || []
  const currentStock = stockData?.data?.quantity || 0

  return (
    <Card className='border-2'>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle className='flex items-center gap-2'>
              <ArrowRight className='h-5 w-5' />
              Transfer Stock Between Locations
            </CardTitle>
            <p className='text-sm text-muted-foreground'>
              Move inventory from one location to another
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <div className='grid gap-6 md:grid-cols-2'>
              {/* Left Column */}
              <div className='space-y-4'>
                <div className='rounded-lg border-2 border-dashed p-4'>
                  <div className='mb-3 flex items-center gap-2'>
                    <MapPin className='h-4 w-4 text-blue-600' />
                    <h3 className='font-semibold'>Source Location</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name='from_location_id'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>From Location</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value)
                            setFromLocation(value)
                          }}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select source location' />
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

                <div className='rounded-lg border-2 border-dashed p-4'>
                  <div className='mb-3 flex items-center gap-2'>
                    <MapPin className='h-4 w-4 text-green-600' />
                    <h3 className='font-semibold'>Destination Location</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name='to_location_id'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>To Location</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select destination location' />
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
              </div>

              {/* Right Column */}
              <div className='space-y-4'>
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
                            <SelectValue placeholder='Select item to transfer' />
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

                {selectedItem && fromLocation && (
                  <div className='rounded-lg bg-blue-500/10 p-4'>
                    <div className='flex items-center justify-between'>
                      <span className='text-sm font-medium'>Available Stock:</span>
                      <Badge variant='outline' className='text-lg font-bold'>
                        {currentStock} units
                      </Badge>
                    </div>
                  </div>
                )}

                <FormField
                  control={form.control}
                  name='quantity'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transfer Quantity</FormLabel>
                      <FormControl>
                        <Input
                          type='number'
                          placeholder='Enter quantity'
                          {...field}
                          min={1}
                          max={currentStock}
                        />
                      </FormControl>
                      <FormDescription>
                        {currentStock > 0
                          ? `Maximum available: ${currentStock} units`
                          : 'No stock available at source location'}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='batch_number'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Batch Number (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder='Enter batch number' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            <div className='space-y-4'>
              <div className='grid gap-4 md:grid-cols-2'>
                <FormField
                  control={form.control}
                  name='reference_no'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Number (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder='e.g., TR-2025-001' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='serial_number'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Serial Number (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder='Enter serial number' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name='notes'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='Add any additional notes about this transfer...'
                        className='resize-none'
                        rows={3}
                        {...field}
                      />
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
                onClick={() => {
                  form.reset()
                  setSelectedItem(null)
                  setFromLocation(null)
                }}
              >
                Reset
              </Button>
              <Button type='submit' disabled={transferMutation.isPending}>
                {transferMutation.isPending && (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                )}
                <ArrowRight className='mr-2 h-4 w-4' />
                Transfer Stock
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
