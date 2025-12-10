import { useEffect, useState } from 'react'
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
import { ModelsMaterialRequest } from 'client'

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

import {
  MATERIAL_REQUEST_PRIORITIES,
  MATERIAL_REQUEST_STATUSES,
  MATERIAL_REQUEST_TYPES,
} from '../../constant'
import { materialRequestColumns as columns } from './material-request-columns'

type DataTableProps = {
  data: ModelsMaterialRequest[]
  search: Record<string, unknown>
  navigate: NavigateFn
}

export function PendingMaterialRequestTable({
  data,
  search,
  navigate,
}: DataTableProps) {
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
            options: MATERIAL_REQUEST_STATUSES.map((s) => ({
              label: s.label,
              value: s.value,
            })),
          },
          {
            columnId: 'priority',
            title: 'Priority',
            options: MATERIAL_REQUEST_PRIORITIES.map((p) => ({
              label: p.label,
              value: p.value,
              icon: p.icon,
            })),
          },
          {
            columnId: 'type',
            title: 'Type',
            options: MATERIAL_REQUEST_TYPES.map((t) => ({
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
                                Department
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.department?.name || '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Requested By
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.requested_by_user?.full_name ||
                                  '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Items Count
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.items?.length || 0}{' '}
                                {row.original.items?.length === 1
                                  ? 'item'
                                  : 'items'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Requested Date
                              </dt>
                              <dd className='mt-1 text-sm'>
                                {row.original.requested_date
                                  ? format(
                                      new Date(row.original.requested_date),
                                      'PPP'
                                    )
                                  : '-'}
                              </dd>
                            </div>
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Fulfillment Progress
                              </dt>
                              <dd className='mt-1'>
                                <div className='flex items-center gap-2'>
                                  <div className='bg-muted h-2 w-24 overflow-hidden rounded-full'>
                                    <div
                                      className='bg-primary h-full transition-all'
                                      style={{
                                        width: `${row.original.fulfillment_percent || 0}%`,
                                      }}
                                    />
                                  </div>
                                  <span className='text-sm tabular-nums'>
                                    {row.original.fulfillment_percent || 0}%
                                  </span>
                                </div>
                              </dd>
                            </div>
                          </div>
                          {row.original.description && (
                            <div>
                              <dt className='text-muted-foreground text-sm font-medium'>
                                Description
                              </dt>
                              <dd className='text-muted-foreground mt-1 text-sm'>
                                {row.original.description}
                              </dd>
                            </div>
                          )}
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
                </>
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
