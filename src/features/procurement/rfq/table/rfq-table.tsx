import { Fragment, useEffect, useState } from 'react'
import { z } from 'zod'
import { format } from 'date-fns'
import {
  type SortingState,
  type VisibilityState,
  type ExpandedState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { zPostProcurementRfqsData } from 'client/zod.gen'
import { cn } from '@/lib/utils'
import { type NavigateFn, useTableUrlState } from '@/hooks/use-table-url-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataTableToolbar } from '@/components/data-table'
import {
  RFQ_STATUSES,
  RFQ_PRIORITIES,
  RFQ_TYPES,
} from '../constant'
import { rfqListColumns as columns } from './rfq-list-column'

// create the type from the zod schema and extend the user model
type Rfq = z.infer<typeof zPostProcurementRfqsData>['body'] & {
  id: string
}

type DataTableProps = {
  data: Rfq[]
  search: Record<string, unknown>
  navigate: NavigateFn
}

export function RfqTable({ data, search, navigate }: DataTableProps) {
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
      { columnId: 'title', searchKey: 'title', type: 'string' },
      { columnId: 'status', searchKey: 'status', type: 'array' },
      { columnId: 'priority', searchKey: 'priority', type: 'array' },
      { columnId: 'type', searchKey: 'type', type: 'array' },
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
        searchPlaceholder='Search by title or request number...'
        searchKey='title'
        filters={[
          {
            columnId: 'status',
            title: 'Status',
            options: RFQ_STATUSES.map((s) => ({
              label: s.label,
              value: s.value,
            })),
          },
          {
            columnId: 'priority',
            title: 'Priority',
            options: RFQ_PRIORITIES.map((p) => ({
              label: p.label,
              value: p.value,
              icon: p.icon,
            })),
          },
          {
            columnId: 'type',
            title: 'Type',
            options: RFQ_TYPES.map((t) => ({
              label: t.label,
              value: t.value,
            })),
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
                          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Created By
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {/* @ts-ignore */}
                                {row.original.created_by_user?.full_name || '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Required Delivery Date
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.required_delivery_date
                                  ? format(
                                      new Date(
                                        row.original.required_delivery_date
                                      ),
                                      'dd MMM yyyy'
                                    )
                                  : '-'}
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
                                Estimated Budget
                              </dt>
                              <dd className='mt-1 text-sm font-medium'>
                                {row.original.estimated_budget &&
                                row.original.estimated_budget.toString() !== '0'
                                  ? `${row.original.currency || 'INR'} ${parseFloat(row.original.estimated_budget.toString()).toLocaleString()}`
                                  : '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Quotations Received
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {/* @ts-ignore */}
                                {row.original.quotations_received_count}{' '}
                                {/* @ts-ignore */}
                                {row.original.quotations_received_count > 0
                                  ? 'quotations'
                                  : 'quotation'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Invited Vendors
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {/* @ts-ignore */}
                                {row.original.invited_vendor_count}{' '}
                                {/* @ts-ignore */}
                                {row.original.invited_vendor_count > 0
                                  ? 'vendors'
                                  : 'vendor'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Created At
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {/* @ts-ignore */}
                                {row.original.created_at
                                  ? format(
                                      /* @ts-ignore */
                                      new Date(row.original.created_at),
                                      'dd MMM yyyy, HH:mm'
                                    )
                                  : '-'}
                              </dd>
                            </div>
                          </div>
                          <div className='flex items-center gap-2 pt-2'>
                            <span className='text-muted-foreground text-sm font-medium'>
                              Quick Actions:
                            </span>
                            <div className='flex gap-2'>
                              <button className='text-primary text-sm hover:underline'>
                                View Full Details
                              </button>
                              <span className='text-muted-foreground'>•</span>
                              <button className='text-primary text-sm hover:underline'>
                                Export PDF
                              </button>
                            </div>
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
                  No material requests found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
