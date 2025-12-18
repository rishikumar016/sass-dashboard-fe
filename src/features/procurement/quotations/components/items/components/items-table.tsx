import { useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnFiltersState,
  type ExpandedState,
  type PaginationState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table'
import { ModelsPurchaseOrderLine } from 'client'

import { cn } from '@/lib/utils'
import { type NavigateFn } from '@/hooks/use-table-url-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataTablePagination, DataTableToolbar } from '@/components/data-table'

import { purchaseOrderLinesColumns as columns } from './items-columns'

const formatCurrency = (value?: string | number) => {
  if (value === undefined || value === null) return '-'
  const parsed = typeof value === 'string' ? parseFloat(value) : value
  if (Number.isNaN(parsed)) return '-'
  return `₹${parsed.toFixed(2)}`
}

const formatPercentage = (value?: string | number) => {
  if (value === undefined || value === null) return '-'
  const parsed = typeof value === 'string' ? parseFloat(value) : value
  if (Number.isNaN(parsed)) return '-'
  return `${parsed}%`
}

type DataTableProps = {
  data: ModelsPurchaseOrderLine[]
  search: Record<string, unknown>
  navigate: NavigateFn
}

export function PurchaseOrderLinesTable({ data }: DataTableProps) {
  // Local UI-only states
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [expanded, setExpanded] = useState<ExpandedState>({})

  // Local state management for table (uncomment to use local-only state, not synced with URL)
  const [columnFilters, onColumnFiltersChange] = useState<ColumnFiltersState>(
    []
  )
  const [pagination, onPaginationChange] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  // TODO: FILL THIS WITH URL STATE ⚠️

  // Synced with URL states (keys/defaults mirror users route search schema)
  // const {
  //   columnFilters,
  //   onColumnFiltersChange,
  //   pagination,
  //   onPaginationChange,
  //   ensurePageInRange,
  // } = useTableUrlState({
  //   search,
  //   navigate,
  //   pagination: { defaultPage: 1, defaultPageSize: 10 },
  //   globalFilter: { enabled: false },
  //   columnFilters: [
  //     { columnId: 'item.name', searchKey: 'name', type: 'string' },
  //     { columnId: 'item.is_active', searchKey: 'is_active', type: 'array' },
  //     { columnId: 'item.item_type', searchKey: 'item_type', type: 'array' },
  //   ],
  // })

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      pagination,
      rowSelection,
      columnFilters,
      columnVisibility,
      expanded,
    },
    enableRowSelection: true,
    onPaginationChange,
    onColumnFiltersChange,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onExpandedChange: setExpanded,
    getExpandedRowModel: getExpandedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  // useEffect(() => {
  //   ensurePageInRange(table.getPageCount())
  // }, [table, ensurePageInRange])

  return (
    <div
      className={cn(
        'max-sm:has-[div[role="toolbar"]]:mb-16', // Add margin bottom to the table on mobile when the toolbar is visible
        'flex flex-1 flex-col gap-4'
      )}
    >
      <DataTableToolbar
        table={table}
        searchPlaceholder='Filter items...'
        searchKey='item.name'
        filters={[
          {
            columnId: 'item.is_active',
            title: 'Status',
            options: [
              { label: 'Active', value: 'true' },
              { label: 'Inactive', value: 'false' },
            ],
          },
          {
            columnId: 'item.item_type',
            title: 'Variants',
            options: [
              { label: 'Raw Material', value: 'RAW_MATERIAL' },
              { label: 'Component', value: 'COMPONENT' },
              { label: 'Finished Product', value: 'FINISHED_PRODUCT' },
            ],
          },
        ]}
      />
      <div className='overflow-hidden rounded-md border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className='group/row'>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      className={cn(
                        'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                        header.column.columnDef.meta?.className,
                        header.column.columnDef.meta?.thClassName
                      )}
                    >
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
                <>
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className='group/row'
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                          cell.column.columnDef.meta?.className,
                          cell.column.columnDef.meta?.tdClassName
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  {/* Expandable row */}
                  {row.getIsExpanded() && (
                    <TableRow className='hover:bg-transparent'>
                      <TableCell
                        colSpan={columns.length}
                        className='bg-muted/50 p-4'
                      >
                        <div className='space-y-4'>
                          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                SKU
                              </dt>
                              <dd className='mt-1 font-mono text-sm'>
                                {row.original.item?.sku || '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Category
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.item?.category_id || '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Unit Price
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.item?.unit_price
                                  ? `${formatCurrency(row.original.item.unit_price)}/${
                                      row.original.item.unit_of_measure ?? ''
                                    }`
                                  : '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Lead Time
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.item?.lead_time_days
                                  ? `${row.original.item.lead_time_days} days`
                                  : '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Quality Grade
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.item?.quality_grade || '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                HSN Code
                              </dt>
                              <dd className='mt-1 font-mono text-sm'>
                                {row.original.item?.hsn_code || '-'}
                              </dd>
                            </div>
                          </div>
                          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Quoted Quantity
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.quoted_quantity ??
                                  row.original.rfq_item?.quantity ??
                                  '-'}{' '}
                                {row.original.unit_of_measure ||
                                  row.original.rfq_item?.unit_of_measure ||
                                  ''}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Quoted Unit Price
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {formatCurrency(row.original.unit_price)}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Total Price
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {formatCurrency(row.original.total_price)}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Net Price
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {formatCurrency(row.original.net_price)}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Discount
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {formatPercentage(
                                  row.original.discount_percent
                                )}
                                {row.original.discount_amount
                                  ? ` (${formatCurrency(row.original.discount_amount)})`
                                  : ''}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Tax %
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {formatPercentage(row.original.tax_percent)}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Quoted Lead Time
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.lead_time_days
                                  ? `${row.original.lead_time_days} days`
                                  : '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Minimum Order Qty
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.minimum_order_qty ?? '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Alternate Item
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.is_alternate ? 'Yes' : 'No'}
                                {row.original.alternate_reason
                                  ? ` (${row.original.alternate_reason})`
                                  : ''}
                              </dd>
                            </div>
                          </div>
                          {row.original.item_description && (
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Item Description
                              </dt>
                              <dd className='text-muted-foreground mt-1 text-sm'>
                                {row.original.item_description}
                              </dd>
                            </div>
                          )}
                          {row.original.item?.description && (
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Technical Details
                              </dt>
                              <dd className='text-muted-foreground mt-1 text-sm'>
                                {row.original.item.description}
                              </dd>
                            </div>
                          )}
                          {row.original.item?.notes && (
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Notes
                              </dt>
                              <dd className='text-muted-foreground mt-1 text-sm'>
                                {row.original.item.notes}
                              </dd>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} className='mt-auto' />
    </div>
  )
}
