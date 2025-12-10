import { Box } from 'lucide-react'

import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'

export function RfqItemsPrimaryButtons() {
  const { openDialog } = useDialog()

  const handleAddItem = () => {
    openDialog('rfqItemsAdd', { mode: 'add' })
  }

  return (
    <div className='flex gap-2'>
      <Button className='space-x-1' onClick={handleAddItem}>
        <span>Add Item</span> <Box size={18} />
      </Button>
    </div>
  )
}
