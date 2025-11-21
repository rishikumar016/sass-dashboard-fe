import { format } from 'date-fns'
import { type Row } from '@tanstack/react-table'
import { ModelsLocation } from '@varaha-erp/typescript-sdk'
import { MapPin, Calendar, Hash, Building2, Package, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getStatusBadgeClass } from '@/constants/status-styles'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DataTableRowActions } from './data-table-row-actions'

interface LocationCardProps {
  location: ModelsLocation
  row: Row<ModelsLocation>
}

export function LocationCard({ location, row }: LocationCardProps) {
  const createdDate = location.created_at
    ? format(new Date(location.created_at), 'MMM d, yyyy')
    : null

  return (
    <Card
      className={cn(
        'group hover:border-primary/20 relative flex h-full flex-col overflow-hidden transition-all hover:shadow-lg',
        row.getIsSelected() && 'ring-primary ring-2 ring-offset-2'
      )}
    >
      <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-3'>
        <div className='flex min-w-0 flex-1 items-start gap-3'>
          <div className='bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground rounded-full p-2 transition-colors'>
            <Building2 className='h-5 w-5' />
          </div>
          <div className='min-w-0 flex-1 space-y-2'>
            <div className='space-y-1'>
              <CardTitle className='line-clamp-1 text-lg leading-tight font-semibold'>
                {location.name || 'Unnamed Location'}
              </CardTitle>
              {location.code && (
                <div className='flex items-center gap-1.5'>
                  <Hash className='text-muted-foreground h-3 w-3' />
                  <span className='text-muted-foreground font-mono text-xs'>
                    {location.code}
                  </span>
                </div>
              )}
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <Badge
                variant='secondary'
                className={cn(
                  'text-xs',
                  getStatusBadgeClass(
                    location.is_active ? 'active' : 'inactive'
                  )
                )}
              >
                {location.is_active ? 'Active' : 'Inactive'}
              </Badge>
              {location.type && (
                <Badge variant='outline' className='text-xs'>
                  {location.type}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className='ml-2 shrink-0 opacity-0 transition-opacity group-hover:opacity-100'>
          <DataTableRowActions row={row} />
        </div>
      </CardHeader>

      <CardContent className='flex-1 space-y-4 pb-4'>
        {location.description ? (
          <div className='space-y-1.5'>
            <div className='flex items-center gap-1.5'>
              <Info className='text-muted-foreground h-3.5 w-3.5' />
              <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                Description
              </span>
            </div>
            <p className='line-clamp-2 pl-5 text-sm leading-relaxed'>
              {location.description}
            </p>
          </div>
        ) : null}

        <div className='grid grid-cols-1 gap-3'>
          {location.address && (
            <div className='group/item hover:bg-muted/50 flex items-start gap-3 rounded-lg p-2.5 transition-colors'>
              <MapPin className='text-muted-foreground group-hover/item:text-primary mt-0.5 h-4 w-4 shrink-0 transition-colors' />
              <div className='min-w-0 flex-1'>
                <div className='text-muted-foreground mb-0.5 text-xs font-medium'>
                  Address
                </div>
                <div className='line-clamp-2 text-sm leading-relaxed'>
                  {location.address}
                </div>
              </div>
            </div>
          )}

          {location.capacity !== undefined && (
            <div className='group/item hover:bg-muted/50 flex items-center gap-3 rounded-lg p-2.5 transition-colors'>
              <Package className='text-muted-foreground group-hover/item:text-primary h-4 w-4 shrink-0 transition-colors' />
              <div className='flex flex-1 items-center justify-between'>
                <span className='text-muted-foreground text-xs font-medium'>
                  Capacity
                </span>
                <Badge
                  variant='outline'
                  className='bg-background font-mono font-semibold'
                >
                  {location.capacity.toLocaleString()}
                </Badge>
              </div>
            </div>
          )}

          {createdDate && (
            <div className='group/item hover:bg-muted/50 flex items-center gap-3 rounded-lg p-2.5 transition-colors'>
              <Calendar className='text-muted-foreground group-hover/item:text-primary h-4 w-4 shrink-0 transition-colors' />
              <div className='flex flex-1 items-center justify-between'>
                <span className='text-muted-foreground text-xs font-medium'>
                  Created
                </span>
                <span className='text-sm'>{createdDate}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
