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
import { ModelsPurchaseOrder } from 'client/types.gen'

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

import { PO_STATUSES } from '../constant'
import { poListColumns as columns } from './po-list-column'

type DataTableProps = {
  data: ModelsPurchaseOrder[]
  search: Record<string, unknown>
  navigate: NavigateFn
}

export function PurchaseOrderTable({ data, search, navigate }: DataTableProps) {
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
      { columnId: 'po_number', searchKey: 'po_number', type: 'string' },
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
        searchPlaceholder='Search by PO number...'
        searchKey='po_number'
        filters={[
          {
            columnId: 'status',
            title: 'Status',
            options: PO_STATUSES.map((s) => ({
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
                  No purchase orders found.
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
function ExpandedRowContent({ row }: { row: ModelsPurchaseOrder }) {
  const lines = row.lines || []

  return (
    <div className='space-y-4'>
      {/* Simple Details Grid */}
      <div className='grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4'>
        <div>
          <dt className='text-muted-foreground text-sm'>PO Date</dt>
          <dd className='text-sm'>
            {row.po_date ? format(new Date(row.po_date), 'dd MMM yyyy') : '-'}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Total Amount</dt>
          <dd className='text-sm'>
            {row.currency || 'INR'}{' '}
            {parseFloat(String(row.total_amount ?? 0)).toLocaleString('en-IN')}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Tax Amount</dt>
          <dd className='text-sm'>
            {row.currency || 'INR'}{' '}
            {parseFloat(String(row.tax_amount ?? 0)).toLocaleString('en-IN')}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Delivery Location</dt>
          <dd className='text-sm'>{row.delivery_location?.name || '-'}</dd>
        </div>

        <div>
          <dt className='text-muted-foreground text-sm'>Payment Terms</dt>
          <dd className='text-sm'>
            {row.payment_terms?.replace(/_/g, ' ') || '-'}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Advance Payment</dt>
          <dd className='text-sm'>
            {row.currency || 'INR'}{' '}
            {parseFloat(String(row.advance_payment ?? 0)).toLocaleString(
              'en-IN'
            )}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Freight Charges</dt>
          <dd className='text-sm'>
            {row.currency || 'INR'}{' '}
            {parseFloat(String(row.freight_charges ?? 0)).toLocaleString(
              'en-IN'
            )}
          </dd>
        </div>
        <div>
          <dt className='text-muted-foreground text-sm'>Items Count</dt>
          <dd className='text-sm'>{lines.length} item(s)</dd>
        </div>
      </div>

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
