import { useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  CheckCircle,
  ExternalLink,
  Download,
  ArrowUpDown,
  Calendar,
  User,
} from 'lucide-react'
import { ReorderAlert, AlertPriority } from '../types'
import { cn } from '@/lib/utils'

interface ResolvedAlertsProps {
  data: ReorderAlert[]
  onViewDetail?: (alert: ReorderAlert) => void
  onExport?: () => void
}

const priorityConfig: Record<
  AlertPriority,
  { label: string; className: string }
> = {
  critical: {
    label: 'Critical',
    className: 'bg-red-500/10 text-red-600 hover:bg-red-500/20',
  },
  high: {
    label: 'High',
    className: 'bg-orange-500/10 text-orange-600 hover:bg-orange-500/20',
  },
  medium: {
    label: 'Medium',
    className: 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20',
  },
  low: {
    label: 'Low',
    className: 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20',
  },
}

export function ResolvedAlerts({
  data,
  onViewDetail,
  onExport,
}: ResolvedAlertsProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'resolved_at', desc: true },
  ])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [priorityFilter, setPriorityFilter] = useState<string>('all')

  const columns: ColumnDef<ReorderAlert>[] = [
    {
      accessorKey: 'item_name',
      header: ({ column }) => {
        return (
          <Button
            variant='ghost'
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Item
            <ArrowUpDown className='ml-2 h-4 w-4' />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className='flex flex-col'>
          <span className='font-medium'>{row.original.item_name}</span>
          <span className='text-xs text-muted-foreground'>
            SKU: {row.original.item_sku}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'shortage',
      header: 'Shortage',
      cell: ({ row }) => (
        <div className='text-center'>
          <Badge variant='outline' className='text-muted-foreground'>
            -{row.getValue('shortage')}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: ({ row }) => {
        const priority = row.getValue('priority') as AlertPriority
        const config = priorityConfig[priority]
        return (
          <div className='flex justify-center'>
            <Badge className={config.className}>{config.label}</Badge>
          </div>
        )
      },
    },
    {
      accessorKey: 'created_at',
      header: ({ column }) => {
        return (
          <Button
            variant='ghost'
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            <Calendar className='mr-2 h-4 w-4' />
            Created
            <ArrowUpDown className='ml-2 h-4 w-4' />
          </Button>
        )
      },
      cell: ({ row }) => {
        const date = new Date(row.getValue('created_at'))
        return (
          <div className='text-center'>
            {date.toLocaleDateString()}
          </div>
        )
      },
    },
    {
      accessorKey: 'resolved_at',
      header: ({ column }) => {
        return (
          <Button
            variant='ghost'
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            <CheckCircle className='mr-2 h-4 w-4' />
            Resolved
            <ArrowUpDown className='ml-2 h-4 w-4' />
          </Button>
        )
      },
      cell: ({ row }) => {
        const date = row.original.resolved_at
          ? new Date(row.original.resolved_at)
          : null
        return (
          <div className='text-center'>
            {date ? date.toLocaleDateString() : 'N/A'}
          </div>
        )
      },
    },
    {
      accessorKey: 'resolved_by',
      header: () => (
        <div className='flex items-center gap-2'>
          <User className='h-4 w-4' />
          Resolved By
        </div>
      ),
      cell: ({ row }) => (
        <div className='text-center'>
          {row.original.resolved_by || 'System'}
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const alert = row.original
        return (
          <div className='flex justify-center'>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => onViewDetail?.(alert)}
            >
              <ExternalLink className='h-4 w-4' />
            </Button>
          </div>
        )
      },
    },
  ]

  const filteredData = data.filter((item) => {
    const matchesPriority = priorityFilter === 'all' || item.priority === priorityFilter
    return matchesPriority && item.status === 'resolved'
  })

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
  })

  // Calculate stats
  const totalResolved = filteredData.length
  const avgResolutionTime = filteredData.length > 0
    ? filteredData.reduce((acc, alert) => {
        const created = new Date(alert.created_at).getTime()
        const resolved = alert.resolved_at
          ? new Date(alert.resolved_at).getTime()
          : Date.now()
        return acc + (resolved - created)
      }, 0) / filteredData.length / (1000 * 60 * 60 * 24) // Convert to days
    : 0

  return (
    <div className='space-y-6'>
      {/* Stats Cards */}
      <div className='grid gap-4 md:grid-cols-3'>
        <Card>
          <CardHeader className='pb-3'>
            <CardTitle className='text-sm font-medium text-muted-foreground'>
              Total Resolved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{totalResolved}</div>
            <p className='text-xs text-muted-foreground'>Alerts successfully resolved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-3'>
            <CardTitle className='text-sm font-medium text-muted-foreground'>
              Avg Resolution Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {avgResolutionTime.toFixed(1)} days
            </div>
            <p className='text-xs text-muted-foreground'>
              Time from alert to resolution
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-3'>
            <CardTitle className='text-sm font-medium text-muted-foreground'>
              This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {
                filteredData.filter((alert) => {
                  const resolved = alert.resolved_at
                    ? new Date(alert.resolved_at)
                    : null
                  if (!resolved) return false
                  const now = new Date()
                  return (
                    resolved.getMonth() === now.getMonth() &&
                    resolved.getFullYear() === now.getFullYear()
                  )
                }).length
              }
            </div>
            <p className='text-xs text-muted-foreground'>Alerts resolved this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className='flex items-center justify-between gap-4'>
        <div className='flex flex-1 items-center gap-4'>
          <Input
            placeholder='Search items...'
            value={(table.getColumn('item_name')?.getFilterValue() as string) ?? ''}
            onChange={(event) =>
              table.getColumn('item_name')?.setFilterValue(event.target.value)
            }
            className='max-w-sm'
          />
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className='w-[180px]'>
              <SelectValue placeholder='Filter by priority' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Priorities</SelectItem>
              <SelectItem value='critical'>Critical</SelectItem>
              <SelectItem value='high'>High</SelectItem>
              <SelectItem value='medium'>Medium</SelectItem>
              <SelectItem value='low'>Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant='outline' onClick={onExport}>
          <Download className='mr-2 h-4 w-4' />
          Export
        </Button>
      </div>

      {/* Table */}
      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className='h-24 text-center'>
                  <div className='flex flex-col items-center justify-center py-8'>
                    <CheckCircle className='mb-2 h-12 w-12 text-muted-foreground/50' />
                    <p className='text-sm text-muted-foreground'>
                      No resolved alerts found
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className='flex items-center justify-between'>
        <div className='text-sm text-muted-foreground'>
          Showing {table.getRowModel().rows.length} of{' '}
          {table.getFilteredRowModel().rows.length} resolved alert(s)
        </div>
        <div className='flex items-center space-x-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant='outline'
            size='sm'
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
