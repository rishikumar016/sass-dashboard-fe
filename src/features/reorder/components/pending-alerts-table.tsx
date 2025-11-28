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
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertTriangle,
  CheckCircle,
  FileText,
  ExternalLink,
  MoreVertical,
  ArrowUpDown,
  Filter,
  X,
} from 'lucide-react'
import { ReorderAlert, AlertPriority, AlertStatus } from '../types'
import { cn } from '@/lib/utils'

interface PendingAlertsTableProps {
  data: ReorderAlert[]
  onResolve?: (id: string) => void
  onCreateMaterialRequest?: (alert: ReorderAlert) => void
  onCreatePurchaseOrder?: (alert: ReorderAlert) => void
  onViewDetail?: (alert: ReorderAlert) => void
  onBatchResolve?: (ids: string[]) => void
}

const priorityConfig: Record<
  AlertPriority,
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; className: string }
> = {
  critical: {
    label: 'Critical',
    variant: 'destructive',
    className: 'bg-red-500/10 text-red-600 hover:bg-red-500/20',
  },
  high: {
    label: 'High',
    variant: 'default',
    className: 'bg-orange-500/10 text-orange-600 hover:bg-orange-500/20',
  },
  medium: {
    label: 'Medium',
    variant: 'secondary',
    className: 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20',
  },
  low: {
    label: 'Low',
    variant: 'outline',
    className: 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20',
  },
}

const statusConfig: Record<
  AlertStatus,
  { label: string; className: string }
> = {
  pending: { label: 'Pending', className: 'text-orange-600' },
  processing: { label: 'Processing', className: 'text-blue-600' },
  resolved: { label: 'Resolved', className: 'text-green-600' },
}

export function PendingAlertsTable({
  data,
  onResolve,
  onCreateMaterialRequest,
  onCreatePurchaseOrder,
  onViewDetail,
  onBatchResolve,
}: PendingAlertsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('pending')

  const columns: ColumnDef<ReorderAlert>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label='Select all'
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label='Select row'
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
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
      accessorKey: 'current_stock',
      header: ({ column }) => {
        return (
          <Button
            variant='ghost'
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Current Stock
            <ArrowUpDown className='ml-2 h-4 w-4' />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className='text-center font-medium'>{row.getValue('current_stock')}</div>
      ),
    },
    {
      accessorKey: 'reorder_point',
      header: 'Reorder Point',
      cell: ({ row }) => (
        <div className='text-center'>{row.getValue('reorder_point')}</div>
      ),
    },
    {
      accessorKey: 'shortage',
      header: ({ column }) => {
        return (
          <Button
            variant='ghost'
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Shortage
            <ArrowUpDown className='ml-2 h-4 w-4' />
          </Button>
        )
      },
      cell: ({ row }) => {
        const shortage = row.getValue('shortage') as number
        return (
          <div className='text-center'>
            <Badge
              variant='destructive'
              className='bg-red-500/10 text-red-600 hover:bg-red-500/20'
            >
              -{shortage}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: 'safety_stock',
      header: 'Safety Stock',
      cell: ({ row }) => (
        <div className='text-center'>{row.getValue('safety_stock')}</div>
      ),
    },
    {
      accessorKey: 'lead_time_days',
      header: 'Lead Time',
      cell: ({ row }) => (
        <div className='text-center'>
          {row.getValue('lead_time_days')} days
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
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as AlertStatus
        const config = statusConfig[status]
        return (
          <div className={cn('text-center font-medium', config.className)}>
            {config.label}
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
            Created Date
            <ArrowUpDown className='ml-2 h-4 w-4' />
          </Button>
        )
      },
      cell: ({ row }) => {
        const date = new Date(row.getValue('created_at'))
        return (
          <div className='text-center'>
            {date.toLocaleDateString()}
            <div className='text-xs text-muted-foreground'>
              {date.toLocaleTimeString()}
            </div>
          </div>
        )
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const alert = row.original

        return (
          <div className='flex justify-center gap-2'>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => onViewDetail?.(alert)}
            >
              <ExternalLink className='h-4 w-4' />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm'>
                  <MoreVertical className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onResolve?.(alert.id)}>
                  <CheckCircle className='mr-2 h-4 w-4' />
                  Mark as Resolved
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onCreateMaterialRequest?.(alert)}
                >
                  <FileText className='mr-2 h-4 w-4' />
                  Create Material Request
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onCreatePurchaseOrder?.(alert)}
                >
                  <FileText className='mr-2 h-4 w-4' />
                  Create Purchase Order
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onViewDetail?.(alert)}>
                  <ExternalLink className='mr-2 h-4 w-4' />
                  View Item Stock Detail
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]

  const filteredData = data.filter((item) => {
    const matchesPriority = priorityFilter === 'all' || item.priority === priorityFilter
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter
    return matchesPriority && matchesStatus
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
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
  })

  const selectedRows = table.getFilteredSelectedRowModel().rows
  const selectedIds = selectedRows.map((row) => row.original.id)

  return (
    <div className='space-y-4'>
      {/* Filters and Search */}
      <div className='flex items-center gap-4'>
        <div className='flex-1'>
          <Input
            placeholder='Search items...'
            value={(table.getColumn('item_name')?.getFilterValue() as string) ?? ''}
            onChange={(event) =>
              table.getColumn('item_name')?.setFilterValue(event.target.value)
            }
            className='max-w-sm'
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className='w-[180px]'>
            <SelectValue placeholder='Filter by status' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Status</SelectItem>
            <SelectItem value='pending'>Pending</SelectItem>
            <SelectItem value='processing'>Processing</SelectItem>
            <SelectItem value='resolved'>Resolved</SelectItem>
          </SelectContent>
        </Select>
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='outline' size='sm'>
              <Filter className='mr-2 h-4 w-4' />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className='capitalize'
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Batch Actions */}
      {selectedRows.length > 0 && (
        <div className='flex items-center justify-between rounded-md border bg-muted p-4'>
          <div className='flex items-center gap-2'>
            <span className='text-sm font-medium'>
              {selectedRows.length} row(s) selected
            </span>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => table.toggleAllPageRowsSelected(false)}
            >
              <X className='h-4 w-4' />
            </Button>
          </div>
          <div className='flex gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => onBatchResolve?.(selectedIds)}
            >
              <CheckCircle className='mr-2 h-4 w-4' />
              Resolve Selected
            </Button>
            <Button variant='outline' size='sm'>
              Export Selected
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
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
                  No alerts found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className='flex items-center justify-between'>
        <div className='text-sm text-muted-foreground'>
          {table.getFilteredSelectedRowModel().rows.length} of{' '}
          {table.getFilteredRowModel().rows.length} row(s) selected.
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
