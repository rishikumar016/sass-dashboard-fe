import { getRouteApi } from '@tanstack/react-router'
import { Box, Upload } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

const route = getRouteApi('/_authenticated/inventory/items/')

export function ItemsPrimaryButtons() {
  const navigate = route.useNavigate()

  return (
    <div className='flex gap-2'>
      <Can permissions={['item:create', 'item:update']}>
        <Button
          variant='outline'
          className='space-x-1'
          // onClick={() => openDialog('itemsBulkImport')}
        >
          <span>Bulk Import</span> <Upload size={18} />
        </Button>
      </Can>
      <Can permission='item:create'>
        <Button
          className='space-x-1'
          onClick={() => navigate({ to: '/inventory/items/add' })}
        >
          <span>Add Item</span> <Box size={18} />
        </Button>
      </Can>
    </div>
  )
}
