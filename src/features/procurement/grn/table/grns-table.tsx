import { Fragment, useEffect, useState } from 'react'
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
import { ModelsGoodsReceiptNote } from 'client'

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

import { GRN_STATUSES } from '../constant'
import { grnsListColumns as columns } from './grns-column'

type DataTableProps = {
  data: ModelsGoodsReceiptNote[]
  search: Record<string, unknown>
  navigate: NavigateFn
}

export function GrnsTable({ data, search, navigate }: DataTableProps) {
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
      { columnId: 'grn_number', searchKey: 'grn_number', type: 'string' },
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
        searchPlaceholder='Search by GRN number...'
        searchKey='grn_number'
        filters={[
          {
            columnId: 'status',
            title: 'Status',
            options: GRN_STATUSES.map((s) => ({
              label: s.label,
              value: s.value,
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
                        <ExpandedRowContent row={row.original} />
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
                  No GRNs found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

// EXPANDED ROW CONTENT
function ExpandedRowContent({ row }: { row: ModelsGoodsReceiptNote }) {
  const lines = row.lines || []

  return (
    <div className='space-y-4'>
      {/* Basic Details Grid */}
      <div className='grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4'>
        <div>
          <dt className='text-muted-foreground text-sm'>Invoice Number</dt>
          <dd className='text-sm'>{row.invoice_number || '-'}</dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Invoice Date</dt>
          <dd className='text-sm'>
            {row.invoice_date
              ? format(new Date(row.invoice_date), 'dd MMM yyyy')
              : '-'}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Vehicle Number</dt>
          <dd className='text-sm'>{row.vehicle_number || '-'}</dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Received By</dt>
          <dd className='text-sm'>{row.receiver_user?.full_name || '-'}</dd>
        </div>

        <div>
          <dt className='text-muted-foreground text-sm'>Total Received Qty</dt>
          <dd className='text-sm'>
            {parseFloat(String(row.total_received_qty ?? 0)).toLocaleString(
              'en-IN'
            )}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Total Accepted Qty</dt>
          <dd className='text-sm'>
            {parseFloat(String(row.total_accepted_qty ?? 0)).toLocaleString(
              'en-IN'
            )}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Total Rejected Qty</dt>
          <dd className='text-sm'>
            {parseFloat(String(row.total_rejected_qty ?? 0)).toLocaleString(
              'en-IN'
            )}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Acceptance Rate</dt>
          <dd className='text-sm'>
            {parseFloat(String(row.acceptance_rate ?? 0)).toFixed(2)}%
          </dd>
        </div>

        <div>
          <dt className='text-muted-foreground text-sm'>Inspection Required</dt>
          <dd className='text-sm'>{row.inspection_required ? 'Yes' : 'No'}</dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Stock Updated</dt>
          <dd className='text-sm'>{row.stock_updated ? 'Yes' : 'No'}</dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Items Count</dt>
          <dd className='text-sm'>{lines.length} item(s)</dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Location</dt>
          <dd className='text-sm'>{row.received_at_location?.name || '-'}</dd>
        </div>
      </div>

      {/* Notes Section */}
      {row.notes && (
        <div>
          <dt className='text-muted-foreground text-sm'>Notes</dt>
          <dd className='text-sm'>{row.notes}</dd>
        </div>
      )}

      {/* Timestamps */}
      <div className='text-muted-foreground border-t pt-2 text-xs'>
        Created:{' '}
        {row.created_at
          ? format(new Date(row.created_at), 'dd MMM yyyy, HH:mm')
          : '-'}
        {' • '}
        Updated:{' '}
        {row.updated_at
          ? format(new Date(row.updated_at), 'dd MMM yyyy, HH:mm')
          : '-'}
      </div>
    </div>
  )
}
