import { useEffect, useState } from 'react'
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
  type ExpandedState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table'

import { cn } from '@/lib/utils'
import { useTableUrlState, type NavigateFn } from '@/hooks/use-table-url-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataTablePagination, DataTableToolbar } from '@/components/data-table'

import { itemsColumns as columns } from './items-columns'

type DataTableProps = {
  data: any[]
  search: Record<string, unknown>
  navigate: NavigateFn
}

export function ItemsTable({ data, search, navigate }: DataTableProps) {
  // Local UI-only states
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [expanded, setExpanded] = useState<ExpandedState>({})

  // Local state management for table (uncomment to use local-only state, not synced with URL)
  // const [columnFilters, onColumnFiltersChange] = useState<ColumnFiltersState>([])
  // const [pagination, onPaginationChange] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  // Synced with URL states (keys/defaults mirror users route search schema)
  const {
    columnFilters,
    onColumnFiltersChange,
    pagination,
    onPaginationChange,
    ensurePageInRange,
  } = useTableUrlState({
    search,
    navigate,
    pagination: { defaultPage: 1, defaultPageSize: 10 },
    globalFilter: { enabled: false },
    columnFilters: [
      { columnId: 'item.name', searchKey: 'name', type: 'string' },
      { columnId: 'item.item_type', searchKey: 'item_type', type: 'array' },
    ],
  })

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

  useEffect(() => {
    ensurePageInRange(table.getPageCount())
  }, [table, ensurePageInRange])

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
            columnId: 'item.item_type',
            title: 'Item Type',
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
                        <div className='space-y-6'>
                          {/* Quantity Tracking Section */}
                          <div>
                            <h4 className='mb-3 text-sm font-semibold'>
                              Quantity Tracking
                            </h4>
                            <div className='grid gap-4 sm:grid-cols-3'>
                              <div className='bg-background rounded-lg border p-3'>
                                <dt className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                                  Ordered
                                </dt>
                                <dd className='mt-1 text-lg font-semibold'>
                                  {row.original.ordered_quantity || '0'}{' '}
                                  <span className='text-muted-foreground text-sm font-normal'>
                                    {row.original.unit_of_measure}
                                  </span>
                                </dd>
                              </div>
                              <div className='bg-background rounded-lg border p-3'>
                                <dt className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                                  Received
                                </dt>
                                <dd className='mt-1 text-lg font-semibold text-green-600'>
                                  {row.original.received_quantity || '0'}{' '}
                                  <span className='text-muted-foreground text-sm font-normal'>
                                    {row.original.unit_of_measure}
                                  </span>
                                </dd>
                              </div>
                              <div className='bg-background rounded-lg border p-3'>
                                <dt className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                                  Remaining
                                </dt>
                                <dd className='mt-1 text-lg font-semibold text-amber-600'>
                                  {row.original.remaining_quantity || '0'}{' '}
                                  <span className='text-muted-foreground text-sm font-normal'>
                                    {row.original.unit_of_measure}
                                  </span>
                                </dd>
                              </div>
                            </div>
                          </div>

                          {/* Pricing Section */}
                          <div>
                            <h4 className='mb-3 text-sm font-semibold'>
                              Pricing Details
                            </h4>
                            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  Catalog Unit Price
                                </dt>
                                <dd className='mt-1 text-sm'>
                                  {row.original.item?.unit_price
                                    ? `₹${parseFloat(row.original.item.unit_price).toFixed(2)}`
                                    : '-'}
                                </dd>
                              </div>
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  PO Unit Price
                                </dt>
                                <dd className='mt-1 text-sm font-medium'>
                                  {row.original.unit_price
                                    ? `₹${parseFloat(row.original.unit_price).toFixed(2)}`
                                    : '-'}
                                </dd>
                              </div>
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  Tax Rate
                                </dt>
                                <dd className='mt-1 text-sm'>
                                  {row.original.tax_rate
                                    ? `${row.original.tax_rate}%`
                                    : '0%'}
                                </dd>
                              </div>
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  Discount
                                </dt>
                                <dd className='mt-1 text-sm'>
                                  {parseFloat(
                                    row.original.discount_percentage
                                  ) > 0
                                    ? `${row.original.discount_percentage}%`
                                    : '-'}
                                </dd>
                              </div>
                            </div>
                          </div>

                          {/* Item Details Section */}
                          <div>
                            <h4 className='mb-3 text-sm font-semibold'>
                              Item Details
                            </h4>
                            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  SKU
                                </dt>
                                <dd className='mt-1 font-mono text-sm'>
                                  {row.original.item?.sku || '-'}
                                </dd>
                              </div>
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  HSN Code
                                </dt>
                                <dd className='mt-1 font-mono text-sm'>
                                  {row.original.item?.hsn_code || '-'}
                                </dd>
                              </div>
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  Quality Grade
                                </dt>
                                <dd className='mt-1 text-sm'>
                                  {row.original.item?.quality_grade || '-'}
                                </dd>
                              </div>
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  Lead Time
                                </dt>
                                <dd className='mt-1 text-sm'>
                                  {row.original.item?.lead_time_days
                                    ? `${row.original.item.lead_time_days} days`
                                    : '-'}
                                </dd>
                              </div>
                              {row.original.item?.weight && (
                                <div>
                                  <dt className='text-muted-foreground text-xs font-medium'>
                                    Weight
                                  </dt>
                                  <dd className='mt-1 text-sm'>
                                    {row.original.item.weight} kg
                                  </dd>
                                </div>
                              )}
                              {row.original.item?.dimensions && (
                                <div>
                                  <dt className='text-muted-foreground text-xs font-medium'>
                                    Dimensions
                                  </dt>
                                  <dd className='mt-1 text-sm'>
                                    {row.original.item.dimensions.length} ×{' '}
                                    {row.original.item.dimensions.width} ×{' '}
                                    {row.original.item.dimensions.height}{' '}
                                    {row.original.item.dimensions.unit}
                                  </dd>
                                </div>
                              )}
                              {row.original.item?.barcode && (
                                <div>
                                  <dt className='text-muted-foreground text-xs font-medium'>
                                    Barcode
                                  </dt>
                                  <dd className='mt-1 font-mono text-sm'>
                                    {row.original.item.barcode}
                                  </dd>
                                </div>
                              )}
                              <div>
                                <dt className='text-muted-foreground text-xs font-medium'>
                                  Tracking
                                </dt>
                                <dd className='mt-1 flex gap-2 text-sm'>
                                  {row.original.item?.is_batch_tracked && (
                                    <span className='rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700'>
                                      Batch
                                    </span>
                                  )}
                                  {row.original.item?.is_serial_tracked && (
                                    <span className='rounded bg-purple-100 px-2 py-0.5 text-xs text-purple-700'>
                                      Serial
                                    </span>
                                  )}
                                  {!row.original.item?.is_batch_tracked &&
                                    !row.original.item?.is_serial_tracked && (
                                      <span className='text-muted-foreground'>
                                        -
                                      </span>
                                    )}
                                </dd>
                              </div>
                            </div>
                          </div>

                          {/* Description & Notes Section */}
                          {(row.original.item_description ||
                            row.original.item?.description ||
                            row.original.item?.notes) && (
                            <div>
                              <h4 className='mb-3 text-sm font-semibold'>
                                Description & Notes
                              </h4>
                              <div className='space-y-3'>
                                {row.original.item_description && (
                                  <div>
                                    <dt className='text-muted-foreground text-xs font-medium'>
                                      Line Description
                                    </dt>
                                    <dd className='mt-1 text-sm'>
                                      {row.original.item_description}
                                    </dd>
                                  </div>
                                )}
                                {row.original.item?.description && (
                                  <div>
                                    <dt className='text-muted-foreground text-xs font-medium'>
                                      Item Description
                                    </dt>
                                    <dd className='text-muted-foreground mt-1 text-sm'>
                                      {row.original.item.description}
                                    </dd>
                                  </div>
                                )}
                                {row.original.item?.notes && (
                                  <div>
                                    <dt className='text-muted-foreground text-xs font-medium'>
                                      Notes
                                    </dt>
                                    <dd className='text-muted-foreground mt-1 text-sm'>
                                      {row.original.item.notes}
                                    </dd>
                                  </div>
                                )}
                              </div>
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
