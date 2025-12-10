import { getRouteApi } from '@tanstack/react-router'
import { Grid3x3, List, Plus } from 'lucide-react'

import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Can } from '@/components/auth/can'

const route = getRouteApi('/_authenticated/inventory/locations')

export function LocationsPrimaryButtons() {
  const { openDialog } = useDialog()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const view = search.view ?? 'list'

  const handleViewChange = (value: string) => {
    if (value) {
      navigate({
        search: (prev) => ({
          ...prev,
          view: value as 'list' | 'grid',
        }),
      })
    }
  }

  return (
    <div className='flex items-center gap-2'>
      <ToggleGroup
        type='single'
        value={view}
        onValueChange={handleViewChange}
        variant='outline'
        size='sm'
      >
        <ToggleGroupItem value='list' aria-label='List view'>
          <List className='h-4 w-4' />
        </ToggleGroupItem>
        <ToggleGroupItem value='grid' aria-label='Grid view'>
          <Grid3x3 className='h-4 w-4' />
        </ToggleGroupItem>
      </ToggleGroup>

      <Can permission='item:create'>
        <Button
          className='space-x-1'
          onClick={() => openDialog('locationsAdd', { mode: 'add' })}
        >
          <span>Add Location</span> <Plus size={18} />
        </Button>
      </Can>
    </div>
  )
}
