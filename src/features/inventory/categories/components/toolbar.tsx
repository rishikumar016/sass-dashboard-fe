import { Cross2Icon } from '@radix-ui/react-icons'
import { getRouteApi } from '@tanstack/react-router'
import { type Table } from '@tanstack/react-table'
import { ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DataTableFacetedFilter } from '@/components/data-table/faceted-filter'
import { DataTableViewOptions } from '@/components/data-table/view-options'

const route = getRouteApi('/_authenticated/inventory/categories')

type CategoriesToolbarProps<TData> = {
  table: Table<TData>
  searchPlaceholder?: string
  searchKey?: string
  shouldShowViewOptions?: boolean
  filters?: {
    columnId: string
    title: string
    options: {
      label: string
      value: string
      icon?: React.ComponentType<{ className?: string }>
    }[]
  }[]
}

export function CategoriesToolbar<TData>({
  table,
  searchPlaceholder = 'Filter...',
  searchKey,
  shouldShowViewOptions = true,
  filters = [],
}: CategoriesToolbarProps<TData>) {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const isFiltered =
    table.getState().columnFilters.length > 0 || table.getState().globalFilter

  const isAllExpanded = table.getIsAllRowsExpanded()
  const expandButtonLabel = search.expand ? 'Collapse all' : 'Expand all'

  const handleExpandAll = () => {
    navigate({
      search: (prev) => ({
        ...prev,
        expand: !prev.expand,
      }),
    })
    table.toggleAllRowsExpanded()
  }

  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2'>
        {searchKey ? (
          <Input
            placeholder={searchPlaceholder}
            value={
              (table.getColumn(searchKey)?.getFilterValue() as string) ?? ''
            }
            onChange={(event) =>
              table.getColumn(searchKey)?.setFilterValue(event.target.value)
            }
            className='h-8 w-[150px] lg:w-[250px]'
          />
        ) : (
          <Input
            placeholder={searchPlaceholder}
            value={table.getState().globalFilter ?? ''}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            className='h-8 w-[150px] lg:w-[250px]'
          />
        )}
        <div className='flex gap-x-2'>
          {filters.map((filter) => {
            const column = table.getColumn(filter.columnId)
            if (!column) return null
            return (
              <DataTableFacetedFilter
                key={filter.columnId}
                column={column}
                title={filter.title}
                options={filter.options}
              />
            )
          })}
        </div>
        {isFiltered && (
          <Button
            variant='ghost'
            onClick={() => {
              table.resetColumnFilters()
              table.setGlobalFilter('')
            }}
            className='h-8 px-2 lg:px-3'
          >
            Reset
            <Cross2Icon className='ms-2 h-4 w-4' />
          </Button>
        )}
        {/* expand all button */}
        <Button
          type='button'
          variant='secondary'
          size='sm'
          title='Expand All Children'
          aria-pressed={isAllExpanded}
          onClick={handleExpandAll}
          className='flex items-center gap-2 px-3 text-sm font-medium'
        >
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform duration-200',
              isAllExpanded ? 'rotate-180' : 'rotate-0'
            )}
          />
          <span>{expandButtonLabel}</span>
        </Button>
      </div>
      {shouldShowViewOptions && <DataTableViewOptions table={table} />}
    </div>
  )
}
