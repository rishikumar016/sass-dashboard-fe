import { useState } from 'react'
import { z } from 'zod'
import { format } from 'date-fns'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsStockLedger, ModelsTransactionType } from 'client'
import {
  History,
  ArrowDownCircle,
  ArrowUpCircle,
  ArrowLeftRight,
  Edit3,
  Package,
  FileText,
  Filter,
} from 'lucide-react'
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

const route = getRouteApi('/_authenticated/inventory/items/$id/stock')

const TRANSACTION_CONFIG: Record<
  ModelsTransactionType,
  {
    label: string
    icon: any
    color: string
    bgColor: string
  }
> = {
  RECEIPT: {
    label: 'Receipt',
    icon: ArrowDownCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-500/10',
  },
  ISSUE: {
    label: 'Issue',
    icon: ArrowUpCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-500/10',
  },
  TRANSFER: {
    label: 'Transfer',
    icon: ArrowLeftRight,
    color: 'text-blue-600',
    bgColor: 'bg-blue-500/10',
  },
  RETURN: {
    label: 'Return',
    icon: ArrowDownCircle,
    color: 'text-purple-600',
    bgColor: 'bg-purple-500/10',
  },
  ADJUSTMENT_ADD: {
    label: 'Adjustment (+)',
    icon: Edit3,
    color: 'text-green-600',
    bgColor: 'bg-green-500/10',
  },
  ADJUSTMENT_SUB: {
    label: 'Adjustment (-)',
    icon: Edit3,
    color: 'text-orange-600',
    bgColor: 'bg-orange-500/10',
  },
  PRODUCTION: {
    label: 'Production',
    icon: Package,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-500/10',
  },
  CONSUMPTION: {
    label: 'Consumption',
    icon: Package,
    color: 'text-amber-600',
    bgColor: 'bg-amber-500/10',
  },
  SALE: {
    label: 'Sale',
    icon: ArrowUpCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-500/10',
  },
  PURCHASE: {
    label: 'Purchase',
    icon: ArrowDownCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-500/10',
  },
  SCRAP: {
    label: 'Scrap',
    icon: ArrowUpCircle,
    color: 'text-gray-600',
    bgColor: 'bg-gray-500/10',
  },
  CYCLE_COUNT: {
    label: 'Cycle Count',
    icon: FileText,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-500/10',
  },
}

// Filter form schema
const filterSchema = z.object({
  location_id: z.string().optional(),
  transaction_type: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
})

export function StockHistory() {
  const { id } = route.useParams()
  const { useStockHistory, useLocations } = useApi()

  // Form state for filters
  const form = useForm<z.infer<typeof filterSchema>>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      location_id: '',
      transaction_type: '',
      start_date: '',
      end_date: '',
    },
  })

  // Filter state
  const [filters, setFilters] = useState<{
    location_id?: string
    transaction_type?: string
    start_date?: string
    end_date?: string
  }>({})

  // Handle filter submission
  const onSubmit = async (values: z.infer<typeof filterSchema>) => {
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

  // Handle clear filters
  const handleClearFilters = () => {
    form.reset()
    setFilters({})
  }

  const { data: historyData, isLoading: isLoadingHistory } = useStockHistory(
    id,
    filters
  )
  const { data: locationsData, isLoading: isLoadingLocations } = useLocations()

  const isLoading = isLoadingHistory || isLoadingLocations

  if (isLoading) {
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
                          onValueChange={(value) =>
                            field.onChange(value === 'all' ? '' : value)
                          }
                          value={field.value || 'all'}
                        >
                          <FormControl className='w-full'>
                            <SelectTrigger>
                              <SelectValue placeholder='All types' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='all'>All Types</SelectItem>
                            <SelectItem value='RECEIPT'>Receipt</SelectItem>
                            <SelectItem value='ISSUE'>Issue</SelectItem>
                            <SelectItem value='RETURN'>Return</SelectItem>
                            <SelectItem value='TRANSFER_IN'>
                              Transfer In
                            </SelectItem>
                            <SelectItem value='TRANSFER_OUT'>
                              Transfer Out
                            </SelectItem>
                            <SelectItem value='ADJUSTMENT_ADD'>
                              Adjustment (+)
                            </SelectItem>
                            <SelectItem value='ADJUSTMENT_SUB'>
                              Adjustment (-)
                            </SelectItem>
                            <SelectItem value='PRODUCTION'>
                              Production
                            </SelectItem>
                            <SelectItem value='CONSUMPTION'>
                              Consumption
                            </SelectItem>
                            <SelectItem value='SALE'>Sale</SelectItem>
                            <SelectItem value='PURCHASE'>Purchase</SelectItem>
                            <SelectItem value='SCRAP'>Scrap</SelectItem>
                            <SelectItem value='CYCLE_COUNT'>
                              Cycle Count
                            </SelectItem>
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
        {transactions.length === 0 ? (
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
                    <TableHead>Type</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className='text-right'>Quantity</TableHead>
                    <TableHead className='text-right'>Balance</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Batch/Serial</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction, index) => {
                    const config =
                      TRANSACTION_CONFIG[
                        transaction.transaction_type as ModelsTransactionType
                      ] || TRANSACTION_CONFIG.RECEIPT
                    const Icon = config.icon
                    const location = locationMap[transaction.location_id || '']
                    const isPositive = (transaction.quantity || 0) > 0

                    return (
                      <TableRow key={transaction.uuid || index}>
                        <TableCell className='text-muted-foreground text-sm'>
                          {transaction.created_at
                            ? format(
                                new Date(transaction.created_at),
                                'MMM dd, yyyy HH:mm'
                              )
                            : '-'}
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <div
                              className={`rounded-full ${config.bgColor} p-1.5`}
                            >
                              <Icon className={`h-3.5 w-3.5 ${config.color}`} />
                            </div>
                            <span className='text-sm font-medium'>
                              {config.label}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {location ? (
                            <div className='flex flex-col'>
                              <span className='text-sm font-medium'>
                                {location.name}
                              </span>
                              <span className='text-muted-foreground text-xs'>
                                {location.code}
                              </span>
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell className='text-right'>
                          <span
                            className={`font-semibold ${
                              isPositive ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {isPositive ? '+' : ''}
                            {transaction.quantity?.toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className='text-right font-medium'>
                          {transaction.balance_after?.toLocaleString() || '-'}
                        </TableCell>
                        <TableCell>
                          {transaction.reference_no ? (
                            <div className='flex flex-col'>
                              <Badge variant='outline' className='w-fit'>
                                {transaction.reference_no}
                              </Badge>
                              {transaction.reference_type && (
                                <span className='text-muted-foreground text-xs'>
                                  {transaction.reference_type}
                                </span>
                              )}
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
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
                        <TableCell className='text-muted-foreground max-w-xs truncate text-sm'>
                          {transaction.notes || '-'}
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
