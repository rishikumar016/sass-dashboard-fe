import { FolderTree, List, Grid3x3 } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Can } from '@/components/auth/can'

const route = getRouteApi('/_authenticated/inventory/categories')

export function CategoriesPrimaryButtons() {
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
          expand: true,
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
          onClick={() => openDialog('categoriesAdd', { mode: 'add' })}
        >
          <span>Add Category</span> <FolderTree size={18} />
        </Button>
      </Can>
    </div>
  )
}
