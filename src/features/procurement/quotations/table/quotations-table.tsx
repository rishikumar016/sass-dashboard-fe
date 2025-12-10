import { Fragment, useEffect, useState } from 'react'
import { z } from 'zod'
import { format } from 'date-fns'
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
import { zPostProcurementQuotationsData } from 'client/zod.gen'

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
import { DataTableToolbar } from '@/components/data-table'

import { quotationsListColumns as columns } from './quotations-column'

// create the type from the zod schema and extend the user model
type Quotation = z.infer<typeof zPostProcurementQuotationsData>['body'] & {
  id: string
}

type DataTableProps = {
  data: Quotation[]
  search: Record<string, unknown>
  navigate: NavigateFn
}

export function QuotationsTable({ data, search, navigate }: DataTableProps) {
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const {
    columnFilters,
    onColumnFiltersChange,
    pagination,
    onPaginationChange,
    ensurePageInRange,
  } = useTableUrlState({
    search,
    navigate,
    pagination: { defaultPage: 1, defaultPageSize: 20 },
    globalFilter: { enabled: false },
    columnFilters: [
      {
        columnId: 'quotation_number',
        searchKey: 'quotation_number',
        type: 'string',
      },
      { columnId: 'status', searchKey: 'status', type: 'array' },
    ],
  })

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
        'max-sm:has-[div[role="toolbar"]]:mb-16',
        'flex flex-1 flex-col gap-4'
      )}
    >
      <DataTableToolbar
        table={table}
        searchPlaceholder='Search by quotation number...'
        searchKey='quotation_number'
        filters={[
          {
            columnId: 'status',
            title: 'Status',
            options: [
              { label: 'Draft', value: 'DRAFT' },
              { label: 'Submitted', value: 'SUBMITTED' },
              { label: 'Under Evaluation', value: 'UNDER_EVALUATION' },
              { label: 'Shortlisted', value: 'SHORTLISTED' },
              { label: 'Awarded', value: 'AWARDED' },
              { label: 'Rejected', value: 'REJECTED' },
              { label: 'Withdrawn', value: 'WITHDRAWN' },
            ],
          },
        ]}
      />

      <div className='overflow-hidden rounded-md border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className='group/row'>
                {headerGroup.headers.map((header) => (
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
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <Fragment key={row.id}>
                  <TableRow
                    data-state={row.getIsSelected() && 'selected'}
                    className='group/row'
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          'group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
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
                  {row.getIsExpanded() && (
                    <TableRow className='hover:bg-transparent'>
                      <TableCell
                        colSpan={columns.length}
                        className='bg-muted/50 p-4'
                      >
                        <div className='space-y-4'>
                          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Valid From
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.valid_from
                                  ? format(
                                      new Date(row.original.valid_from),
                                      'dd MMM yyyy'
                                    )
                                  : '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Total Amount
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.currency || 'INR'}{' '}
                                {parseFloat(
                                  // @ts-ignore
                                  row.original.total_amount?.toString() || '0'
                                ).toLocaleString(undefined, {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Tax Amount
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.currency || 'INR'}{' '}
                                {parseFloat(
                                  // @ts-ignore
                                  row.original.tax_amount?.toString() || '0'
                                ).toLocaleString(undefined, {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Delivery Lead Time
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.delivery_lead_time || 0} days
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Payment Terms
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.payment_terms?.replace(
                                  '_',
                                  ' '
                                ) || '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Warranty Period
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.warranty_period || 0} days
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Partial Delivery
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.partial_delivery ? 'Yes' : 'No'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Items Count
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {/* @ts-ignore */}
                                {row.original.items?.length || 0} item(s)
                              </dd>
                            </div>
                          </div>
                          {/* Additional Charges Section */}

                          {(parseFloat(
                            row.original.packing_charges?.toString() || '0'
                          ) > 0 ||
                            parseFloat(
                              row.original.freight_charges?.toString() || '0'
                            ) > 0 ||
                            parseFloat(
                              row.original.insurance_charges?.toString() || '0'
                            ) > 0 ||
                            parseFloat(
                              row.original.other_charges?.toString() || '0'
                            ) > 0) && (
                            <div>
                              <h4 className='mb-2 text-sm font-semibold'>
                                Additional Charges
                              </h4>
                              <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                                {parseFloat(
                                  row.original.packing_charges?.toString() ||
                                    '0'
                                ) > 0 && (
                                  <div>
                                    <dt className='text-muted-foreground text-sm font-medium'>
                                      Packing
                                    </dt>
                                    <dd className='mt-1 text-sm'>
                                      {row.original.currency || 'INR'}{' '}
                                      {parseFloat(
                                        row.original.packing_charges?.toString() ||
                                          '0'
                                      ).toLocaleString()}
                                    </dd>
                                  </div>
                                )}
                                {parseFloat(
                                  row.original.freight_charges?.toString() ||
                                    '0'
                                ) > 0 && (
                                  <div>
                                    <dt className='text-muted-foreground text-sm font-medium'>
                                      Freight
                                    </dt>
                                    <dd className='mt-1 text-sm'>
                                      {row.original.currency || 'INR'}{' '}
                                      {parseFloat(
                                        row.original.freight_charges?.toString() ||
                                          '0'
                                      ).toLocaleString()}
                                    </dd>
                                  </div>
                                )}
                                {parseFloat(
                                  row.original.insurance_charges?.toString() ||
                                    '0'
                                ) > 0 && (
                                  <div>
                                    <dt className='text-muted-foreground text-sm font-medium'>
                                      Insurance
                                    </dt>
                                    <dd className='mt-1 text-sm'>
                                      {row.original.currency || 'INR'}{' '}
                                      {parseFloat(
                                        row.original.insurance_charges?.toString() ||
                                          '0'
                                      ).toLocaleString()}
                                    </dd>
                                  </div>
                                )}
                                {parseFloat(
                                  row.original.other_charges?.toString() || '0'
                                ) > 0 && (
                                  <div>
                                    <dt className='text-muted-foreground text-sm font-medium'>
                                      Other
                                    </dt>
                                    <dd className='mt-1 text-sm'>
                                      {row.original.currency || 'INR'}{' '}
                                      {parseFloat(
                                        row.original.other_charges?.toString() ||
                                          '0'
                                      ).toLocaleString()}
                                    </dd>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                          {/* Scoring Section */}
                          {/* @ts-ignore */}
                          {parseFloat(row.original.total_score || '0') > 0 && (
                            <div>
                              <h4 className='mb-2 text-sm font-semibold'>
                                Evaluation Scores
                              </h4>
                              <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-5'>
                                <div>
                                  <dt className='text-muted-foreground text-sm font-medium'>
                                    Price Score
                                  </dt>
                                  <dd className='mt-1 text-sm font-medium'>
                                    {parseFloat(
                                      // @ts-ignore
                                      row.original.price_score || '0'
                                    ).toFixed(2)}
                                  </dd>
                                </div>
                                <div>
                                  <dt className='text-muted-foreground text-sm font-medium'>
                                    Quality Score
                                  </dt>
                                  <dd className='mt-1 text-sm font-medium'>
                                    {parseFloat(
                                      // @ts-ignore
                                      row.original.quality_score?.toString() ||
                                        '0'
                                    ).toFixed(2)}
                                  </dd>
                                </div>
                                <div>
                                  <dt className='text-muted-foreground text-sm font-medium'>
                                    Delivery Score
                                  </dt>
                                  <dd className='mt-1 text-sm font-medium'>
                                    {parseFloat(
                                      // @ts-ignore
                                      row.original.delivery_score?.toString() ||
                                        '0'
                                    ).toFixed(2)}
                                  </dd>
                                </div>
                                <div>
                                  <dt className='text-muted-foreground text-sm font-medium'>
                                    Vendor Rating
                                  </dt>
                                  <dd className='mt-1 text-sm font-medium'>
                                    {parseFloat(
                                      // @ts-ignore
                                      row.original.vendor_rating_score?.toString() ||
                                        '0'
                                    ).toFixed(2)}
                                  </dd>
                                </div>
                                <div>
                                  <dt className='text-muted-foreground text-sm font-medium'>
                                    Total Score
                                  </dt>
                                  <dd className='mt-1 text-sm font-bold'>
                                    {parseFloat(
                                      // @ts-ignore
                                      row.original.total_score?.toString() ||
                                        '0'
                                    ).toFixed(2)}
                                    {/* @ts-ignore */}
                                    {row.original.rank > 0 && (
                                      <span className='text-muted-foreground ml-2 text-xs'>
                                        {/* @ts-ignore */}
                                        (Rank #{row.original.rank?.toString()})
                                      </span>
                                    )}
                                  </dd>
                                </div>
                              </div>
                            </div>
                          )}
                          <div className='flex items-center gap-2 border-t pt-2'>
                            <span className='text-muted-foreground text-sm'>
                              Created: {/* @ts-ignore */}
                              {row.original.created_at
                                ? format(
                                    new Date(
                                      /* @ts-ignore */
                                      row.original.created_at?.toString() || ''
                                    ),
                                    'dd MMM yyyy, HH:mm'
                                  )
                                : '-'}
                            </span>
                            <span className='text-muted-foreground'>•</span>
                            <span className='text-muted-foreground text-sm'>
                              Updated: {/* @ts-ignore */}
                              {row.original.updated_at
                                ? format(
                                    new Date(
                                      /* @ts-ignore */
                                      row.original.updated_at?.toString() || ''
                                    ),
                                    'dd MMM yyyy, HH:mm'
                                  )
                                : '-'}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  No quotations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
