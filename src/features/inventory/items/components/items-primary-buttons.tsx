import { Box, Upload } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function ItemsPrimaryButtons() {
  const { openDialog } = useDialog()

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
          onClick={() => openDialog('itemsAdd', { mode: 'add' })}
        >
          <span>Add Item</span> <Box size={18} />
        </Button>
      </Can>
    </div>
  )
}
