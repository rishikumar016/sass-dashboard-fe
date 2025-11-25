import { format, isSameYear } from 'date-fns'
import { useApi } from '@/api'
import { ModelsTransactionType } from 'client'
import {
  History,
  ArrowDownCircle,
  ArrowUpCircle,
  ArrowLeftRight,
  Edit3,
  Package,
  FileText,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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

export function StockHistory() {
  const { useStockHistory, useLocations } = useApi()

  const { data: historyData, isLoading: isLoadingHistory } = useStockHistory(
    '1e9e3a75-580d-4afa-ba83-6e7467fef431'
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

  const transactions = Array.isArray(historyData?.data) ? historyData.data : []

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
      <CardContent>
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
                          {/* 11 Nov 02:17 AM (formatted date) if same year, show dd MMM hh:mm a, otherwise show dd MMM yyyy hh:mm a */}
                          {transaction.created_at
                            ? format(
                                new Date(transaction.created_at),
                                isSameYear(
                                  new Date(transaction.created_at),
                                  new Date()
                                )
                                  ? 'dd MMM hh:mm a'
                                  : 'dd MMM yyyy hh:mm a'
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
