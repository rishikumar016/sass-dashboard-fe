import { useState, useEffect } from 'react'
import { z } from 'zod'
import { format } from 'date-fns'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsStockLedger } from 'client'
import { zModelsTransactionType } from 'client/zod.gen'
import { History, Filter } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

// Filter form schema
const filterSchema = z.object({
  item_id: z.string().min(1, 'Item is required'),
  location_id: z.string().optional(),
  transaction_type: zModelsTransactionType,
  start_date: z.string().optional(),
  end_date: z.string().optional(),
})

const route = getRouteApi('/_authenticated/inventory/stock')

export function StockHistory() {
  const { item_id } = route.useSearch()

  const { useStockHistory, useLocations, useItems } = useApi()

  // Form state for filters
  const form = useForm<z.infer<typeof filterSchema>>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      item_id: '',
      location_id: '',
      transaction_type: zModelsTransactionType.enum.RECEIPT,
      start_date: '',
      end_date: '',
    },
  })

  // Selected item and filter state
  const [selectedItemId, setSelectedItemId] = useState<string>('')
  const [filters, setFilters] = useState<{
    location_id?: string
    transaction_type?: string
    start_date?: string
    end_date?: string
  }>({})

  // Handle filter submission
  const onSubmit = async (values: z.infer<typeof filterSchema>) => {
    setSelectedItemId(values.item_id)
    setFilters({
      location_id: values.location_id || undefined,
      transaction_type: values.transaction_type || undefined,
      start_date: values.start_date
        ? new Date(values.start_date).toISOString()
        : undefined,
      end_date: values.end_date
        ? new Date(values.end_date).toISOString()
        : undefined,
    })
  }

  // Pre-fill item_id from URL params and auto-submit
  useEffect(() => {
    if (item_id && !selectedItemId) {
      form.setValue('item_id', item_id)
      setSelectedItemId(item_id)
    }
  }, [item_id, form, selectedItemId])

  // Handle clear filters
  const handleClearFilters = () => {
    form.reset()
    setSelectedItemId('')
    setFilters({})
  }

  const { data: historyData, isLoading: isLoadingHistory } = useStockHistory(
    selectedItemId,
    selectedItemId ? filters : undefined
  )
  const { data: locationsData, isLoading: isLoadingLocations } = useLocations()
  const { data: itemsData, isLoading: isLoadingItems } = useItems()

  const isLoading = isLoadingHistory || isLoadingLocations || isLoadingItems

  if (isLoading && !selectedItemId) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className='h-6 w-48' />
        </CardHeader>
        <CardContent>
          <Skeleton className='h-96 w-full' />
        </CardContent>
      </Card>
    )
  }

  const transactions = Array.isArray(historyData?.data)
    ? (historyData.data as ModelsStockLedger[])
    : []
  const locations = Array.isArray(locationsData?.data) ? locationsData.data : []
  const items = Array.isArray(itemsData?.data) ? itemsData.data : []

  // Create location lookup
  const locationMap = locations.reduce(
    (acc: any, loc: any) => {
      acc[loc.id] = loc
      return acc
    },
    {} as Record<string, any>
  )

  return (
    <Card className='border-2'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <History className='h-5 w-5' />
          Transaction History
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Filter Form */}
        <Card className='border-dashed'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-base'>
              <Filter className='h-4 w-4' />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className='space-y-4'
              >
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
                  {/* Item */}
                  <FormField
                    control={form.control}
                    name='item_id'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Item *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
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

                  {/* Location */}
                  <FormField
                    control={form.control}
                    name='location_id'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <Select
                          onValueChange={(value) =>
                            field.onChange(value === 'all' ? '' : value)
                          }
                          value={field.value || 'all'}
                        >
                          <FormControl className='w-full'>
                            <SelectTrigger>
                              <SelectValue placeholder='All locations' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='all'>All Locations</SelectItem>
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

                  {/* Transaction Type */}
                  <FormField
                    control={form.control}
                    name='transaction_type'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transaction Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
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

                  {/* Start Date */}
                  <FormField
                    control={form.control}
                    name='start_date'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date</FormLabel>
                        <FormControl>
                          <Input type='date' {...field} className='w-full' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* End Date */}
                  <FormField
                    control={form.control}
                    name='end_date'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Date</FormLabel>
                        <FormControl>
                          <Input type='date' {...field} className='w-full' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className='flex gap-2'>
                  <Button type='submit'>
                    <Filter className='mr-2 h-4 w-4' />
                    Apply Filters
                  </Button>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={handleClearFilters}
                  >
                    Clear
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Transaction History Table */}
        {!selectedItemId ? (
          <div className='flex flex-col items-center justify-center py-12 text-center'>
            <Filter className='text-muted-foreground/50 mb-4 h-12 w-12' />
            <h3 className='text-lg font-semibold'>Select an Item</h3>
            <p className='text-muted-foreground text-sm'>
              Please select an item to view its transaction history
            </p>
          </div>
        ) : transactions.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-12 text-center'>
            <History className='text-muted-foreground/50 mb-4 h-12 w-12' />
            <h3 className='text-lg font-semibold'>No Transactions</h3>
            <p className='text-muted-foreground text-sm'>
              No stock movements have been recorded for this item
            </p>
          </div>
        ) : (
          <div className='space-y-4'>
            <div className='rounded-lg border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Batch/Serial</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Total Cost</TableHead>
                    <TableHead>Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction, index) => {
                    const location = locationMap[transaction.location_id || '']
                    const isPositive = (transaction.quantity || 0) > 0

                    return (
                      <TableRow key={transaction.uuid || index}>
                        {/* Date */}
                        <TableCell className='text-muted-foreground text-sm'>
                          {transaction.created_at
                            ? format(
                                new Date(transaction.created_at),
                                'MMM dd, yyyy'
                              )
                            : '-'}
                        </TableCell>

                        {/* Batch/Serial */}
                        <TableCell>
                          {transaction.batch_number ||
                          transaction.serial_number ? (
                            <div className='flex flex-col gap-1'>
                              {transaction.batch_number && (
                                <Badge
                                  variant='secondary'
                                  className='w-fit text-xs'
                                >
                                  B: {transaction.batch_number}
                                </Badge>
                              )}
                              {transaction.serial_number && (
                                <Badge
                                  variant='secondary'
                                  className='w-fit text-xs'
                                >
                                  S: {transaction.serial_number}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>

                        {/* Reference */}
                        <TableCell>
                          {transaction.reference_no ? (
                            <div className='flex flex-col'>
                              <Badge variant='outline' className='w-fit'>
                                {transaction.reference_type}
                              </Badge>
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>

                        {/* Item */}
                        <TableCell>{transaction.item?.name || '-'}</TableCell>

                        {/* Type */}
                        <TableCell>
                          <Badge variant='outline' className='w-fit'>
                            {transaction.transaction_type}
                          </Badge>
                        </TableCell>

                        {/* Location */}
                        <TableCell>
                          {location ? (
                            <div className='flex flex-col'>
                              <span className='text-sm font-medium'>
                                {location.name}
                              </span>
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>

                        {/* Qty */}
                        <TableCell>
                          <span
                            className={`font-semibold ${
                              isPositive ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {isPositive ? '+' : ''}
                            {transaction.quantity?.toLocaleString()}
                          </span>
                        </TableCell>

                        {/* Total Cost */}
                        <TableCell className=''>-</TableCell>

                        {/* Balance */}
                        <TableCell className='font-medium'>
                          {transaction.balance_after?.toLocaleString() || '-'}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
