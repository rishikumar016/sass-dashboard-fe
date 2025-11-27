import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsStockLedger } from 'client'
import { History, Filter } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const route = getRouteApi('/_authenticated/inventory/stock')

export function StockHistory() {
  const { item_id } = route.useSearch()
  const { openDialog } = useDialog()
  const { useStockHistory, useLocations } = useApi()

  // Selected item and filter state (same as before!)
  const [selectedItemId, setSelectedItemId] = useState<string>('')
  const [filters, setFilters] = useState<{
    location_id?: string
    transaction_type?: string
    start_date?: string
    end_date?: string
  }>({})

  // Pre-fill item_id from URL params
  useEffect(() => {
    if (item_id && !selectedItemId) {
      setSelectedItemId(item_id)
    }
  }, [item_id, selectedItemId])

  // Handle opening filter dialog
  const handleOpenFilter = () => {
    openDialog('historyFilter', {
      selectedItemId,
      filters,
      onApplyFilters: (itemId: string, newFilters: typeof filters) => {
        setSelectedItemId(itemId)
        setFilters(newFilters)
      },
    })
  }

  // API call - same as before!
  const { data: historyData, isLoading: isLoadingHistory } = useStockHistory(
    selectedItemId,
    selectedItemId ? filters : undefined
  )
  const { data: locationsData, isLoading: isLoadingLocations } = useLocations()

  const isLoading = isLoadingHistory || isLoadingLocations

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
      <CardHeader className='flex flex-row items-center justify-between'>
        <CardTitle className='flex items-center gap-2'>
          <History className='h-5 w-5' />
          Transaction History
        </CardTitle>

        <Button onClick={handleOpenFilter}>
          <Filter className='mr-2 h-4 w-4' />
          Filter
        </Button>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Active Filters Display */}
        {selectedItemId &&
          Object.keys(filters).some(
            (key) => filters[key as keyof typeof filters]
          ) && (
            <div className='flex flex-wrap gap-2'>
              {filters.location_id && (
                <Badge variant='secondary'>
                  Location:{' '}
                  {locationMap[filters.location_id]?.name || 'Unknown'}
                </Badge>
              )}
              {filters.transaction_type && (
                <Badge variant='secondary'>
                  Type: {filters.transaction_type}
                </Badge>
              )}
              {filters.start_date && (
                <Badge variant='secondary'>
                  From: {format(new Date(filters.start_date), 'MMM dd, yyyy')}
                </Badge>
              )}
              {filters.end_date && (
                <Badge variant='secondary'>
                  To: {format(new Date(filters.end_date), 'MMM dd, yyyy')}
                </Badge>
              )}
            </div>
          )}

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
