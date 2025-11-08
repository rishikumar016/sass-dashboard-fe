import { UserPlus, Upload } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'

export function UsersPrimaryButtons() {
  const { openDialog } = useDialog()

  return (
    <div className='flex gap-2'>
      <Button
        variant='outline'
        className='space-x-1'
        onClick={() => openDialog('usersBulkImport')}
      >
        <span>Bulk Import</span> <Upload size={18} />
      </Button>
      <Button
        className='space-x-1'
        onClick={() => openDialog('usersAdd', { mode: 'add' })}
      >
        <span>Add User</span> <UserPlus size={18} />
      </Button>
    </div>
  )
}
