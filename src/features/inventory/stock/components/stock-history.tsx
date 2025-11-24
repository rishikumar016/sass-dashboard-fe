import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import {
  History,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Search,
  Filter,
  Download,
} from 'lucide-react'
import { useApi } from '@/api'
import { cn } from '@/lib/utils'

const transactionTypes = [
  { value: 'all', label: 'All Transactions' },
  { value: 'RECEIPT', label: 'Receipt' },
  { value: 'ISSUE', label: 'Issue' },
  { value: 'TRANSFER', label: 'Transfer' },
  { value: 'ADJUSTMENT_ADD', label: 'Adjustment (Add)' },
  { value: 'ADJUSTMENT_SUB', label: 'Adjustment (Subtract)' },
]

const getTransactionIcon = (type: string) => {
  switch (type) {
    case 'RECEIPT':
      return <TrendingUp className='h-4 w-4 text-green-600' />
    case 'ISSUE':
      return <TrendingDown className='h-4 w-4 text-red-600' />
    case 'TRANSFER':
      return <ArrowLeftRight className='h-4 w-4 text-blue-600' />
    default:
      return <History className='h-4 w-4' />
  }
}

const getTransactionBadge = (type: string) => {
  const colors = {
    RECEIPT: 'bg-green-500/10 text-green-700 border-green-500/30 dark:text-green-400',
    ISSUE: 'bg-red-500/10 text-red-700 border-red-500/30 dark:text-red-400',
    TRANSFER: 'bg-blue-500/10 text-blue-700 border-blue-500/30 dark:text-blue-400',
    ADJUSTMENT_ADD: 'bg-purple-500/10 text-purple-700 border-purple-500/30 dark:text-purple-400',
    ADJUSTMENT_SUB: 'bg-orange-500/10 text-orange-700 border-orange-500/30 dark:text-orange-400',
  }
  return colors[type as keyof typeof colors] || ''
}

export function StockHistory() {
  const api = useApi()
  const [selectedItem, setSelectedItem] = useState<string>('')
  const [selectedLocation, setSelectedLocation] = useState<string>('')
  const [transactionType, setTransactionType] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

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

  // Fetch stock history
  const { data: historyData, isLoading } = useQuery({
    queryKey: ['stock-history', selectedItem, selectedLocation, transactionType, page],
    queryFn: async () => {
      if (!selectedItem) return null
      
      const params: any = {
        item_id: selectedItem,
        page,
        page_size: 50,
      }
      
      if (selectedLocation) params.location_id = selectedLocation
      if (transactionType !== 'all') params.transaction_type = transactionType

      const response = await api.GET('/inventory/stock/history', {
        params: { query: params },
      })
      return response.data
    },
    enabled: !!selectedItem,
  })

  const items = itemsData?.data || []
  const locations = locationsData?.data || []
  const history = historyData?.data || []

  return (
    <div className='space-y-6'>
      {/* Filters Card */}
      <Card className='border-2'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Filter className='h-5 w-5' />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid gap-4 md:grid-cols-4'>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>Item</label>
              <Select value={selectedItem} onValueChange={setSelectedItem}>
                <SelectTrigger>
                  <SelectValue placeholder='Select item' />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item: any) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium'>Location (Optional)</label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger>
                  <SelectValue placeholder='All locations' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value=''>All Locations</SelectItem>
                  {locations.map((location: any) => (
                    <SelectItem key={location.id} value={location.id}>
                      {location.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium'>Transaction Type</label>
              <Select value={transactionType} onValueChange={setTransactionType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {transactionTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='flex items-end space-x-2'>
              <Button variant='outline' className='flex-1' onClick={() => {
                setSelectedItem('')
                setSelectedLocation('')
                setTransactionType('all')
              }}>
                Clear
              </Button>
              <Button variant='outline' size='icon'>
                <Download className='h-4 w-4' />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Table */}
      <Card className='border-2'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <History className='h-5 w-5' />
            Stock Movement History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!selectedItem ? (
            <div className='flex min-h-[400px] items-center justify-center rounded-lg border-2 border-dashed'>
              <div className='text-center'>
                <Search className='mx-auto h-12 w-12 text-muted-foreground' />
                <h3 className='mt-4 text-lg font-semibold'>Select an Item</h3>
                <p className='text-sm text-muted-foreground'>
                  Choose an item from the filters above to view its stock history
                </p>
              </div>
            </div>
          ) : isLoading ? (
            <div className='space-y-3'>
              {[...Array(10)].map((_, i) => (
                <Skeleton key={i} className='h-16 w-full' />
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className='flex min-h-[400px] items-center justify-center rounded-lg border-2 border-dashed'>
              <div className='text-center'>
                <History className='mx-auto h-12 w-12 text-muted-foreground' />
                <h3 className='mt-4 text-lg font-semibold'>No History Found</h3>
                <p className='text-sm text-muted-foreground'>
                  No stock movements found for the selected filters
                </p>
              </div>
            </div>
          ) : (
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Transaction Type</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className='text-right'>Quantity</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Batch/Serial</TableHead>
                    <TableHead>Performed By</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((record: any) => (
                    <TableRow key={record.id}>
                      <TableCell className='font-mono text-xs'>
                        {format(new Date(record.created_at), 'dd MMM yyyy')}
                        <br />
                        <span className='text-muted-foreground'>
                          {format(new Date(record.created_at), 'HH:mm:ss')}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-2'>
                          {getTransactionIcon(record.transaction_type)}
                          <Badge
                            variant='outline'
                            className={cn('text-xs', getTransactionBadge(record.transaction_type))}
                          >
                            {record.transaction_type.replace('_', ' ')}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='flex flex-col'>
                          <span className='font-medium'>{record.location?.name}</span>
                          <span className='text-xs text-muted-foreground'>
                            {record.location?.code}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className='text-right'>
                        <span
                          className={cn(
                            'font-mono text-lg font-bold',
                            record.transaction_type === 'RECEIPT' ||
                              record.transaction_type === 'ADJUSTMENT_ADD'
                              ? 'text-green-600'
                              : 'text-red-600'
                          )}
                        >
                          {record.transaction_type === 'RECEIPT' ||
                          record.transaction_type === 'ADJUSTMENT_ADD'
                            ? '+'
                            : '-'}
                          {record.quantity}
                        </span>
                      </TableCell>
                      <TableCell>
                        {record.reference_no ? (
                          <div className='flex flex-col'>
                            <span className='font-mono text-xs'>{record.reference_no}</span>
                            {record.reference_type && (
                              <span className='text-xs text-muted-foreground'>
                                {record.reference_type}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className='text-muted-foreground'>—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {record.batch_number || record.serial_number ? (
                          <div className='flex flex-col text-xs'>
                            {record.batch_number && (
                              <span className='font-mono'>Batch: {record.batch_number}</span>
                            )}
                            {record.serial_number && (
                              <span className='font-mono'>S/N: {record.serial_number}</span>
                            )}
                          </div>
                        ) : (
                          <span className='text-muted-foreground'>—</span>
                        )}
                      </TableCell>
                      <TableCell className='text-xs'>{record.created_by || '—'}</TableCell>
                      <TableCell className='max-w-xs'>
                        {record.notes ? (
                          <p className='truncate text-xs text-muted-foreground'>
                            {record.notes}
                          </p>
                        ) : (
                          <span className='text-muted-foreground'>—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
