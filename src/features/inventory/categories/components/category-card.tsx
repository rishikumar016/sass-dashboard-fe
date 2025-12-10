import { format } from 'date-fns'
import { type Row } from '@tanstack/react-table'
import { Calendar, Folder, Package } from 'lucide-react'

import { cn } from '@/lib/utils'
import { getStatusBadgeClass } from '@/constants/status-styles'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import { CategoryNode } from '../utils/tree'
import { DataTableRowActions } from './data-table-row-actions'

interface CategoryCardProps {
  category: CategoryNode
  row: Row<CategoryNode>
  items: Array<{ category_id?: string }>
}

function getItemCount(
  categoryId: string | undefined,
  items: Array<{ category_id?: string }>
) {
  if (!categoryId) return 0
  return items.filter((item) => item.category_id === categoryId).length
}

export function CategoryCard({ category, row, items }: CategoryCardProps) {
  const itemCount = getItemCount(category.id, items)

  const createdDate = category.created_at
    ? format(new Date(category.created_at), 'MMM d, yyyy')
    : null

  return (
    <Card
      className={cn(
        'group relative flex h-full flex-col overflow-hidden transition-all hover:shadow-md',
        row.getIsSelected() && 'ring-primary ring-2 ring-offset-2'
      )}
    >
      <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
        <div className='flex items-start gap-3'>
          <div className='bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground rounded-full p-2 transition-colors'>
            <Package className='h-5 w-5' />
          </div>
          <div className='space-y-1'>
            <CardTitle className='line-clamp-1 text-base font-semibold'>
              {category.name}
            </CardTitle>
            <div className='text-muted-foreground flex items-center gap-2 text-xs'>
              <Badge
                variant='secondary'
                className={getStatusBadgeClass(
                  category.is_active ? 'active' : 'inactive'
                )}
              >
                {category.is_active ? 'Active' : 'Inactive'}
              </Badge>
              {createdDate && (
                <span className='flex items-center gap-1'>
                  <Calendar className='h-3 w-3' />
                  {createdDate}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className='opacity-0 transition-opacity group-hover:opacity-100'>
          <DataTableRowActions row={row} />
        </div>
      </CardHeader>

      <CardContent className='flex-1 pb-3'>
        {category.description ? (
          <p className='text-muted-foreground line-clamp-2 text-sm'>
            {category.description}
          </p>
        ) : (
          <p className='text-muted-foreground/50 text-sm italic'>
            No description provided
          </p>
        )}

        {category.parent?.name && (
          <div className='text-muted-foreground mt-3 flex items-center gap-2 text-xs'>
            <Folder className='h-3.5 w-3.5' />
            <span>
              Parent:{' '}
              <span className='text-foreground font-medium'>
                {category.parent.name}
              </span>
            </span>
          </div>
        )}
      </CardContent>

      <Separator />

      <div className='bg-muted/30 flex items-center justify-between px-6 py-3'>
        <span className='text-muted-foreground text-xs font-medium'>
          Total Items
        </span>
        <Badge variant='outline' className='bg-background font-mono'>
          {itemCount}
        </Badge>
      </div>
    </Card>
  )
}
