import { Upload, UserPlus } from 'lucide-react'

import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function UsersPrimaryButtons() {
  const { openDialog } = useDialog()

  return (
    <div className='flex gap-2'>
      <Can permissions={['user:create', 'user:update']}>
        <Button
          variant='outline'
          className='space-x-1'
          onClick={() => openDialog('usersBulkImport')}
        >
          <span>Bulk Import</span> <Upload size={18} />
        </Button>
      </Can>
      <Can permission='user:create'>
        <Button
          className='space-x-1'
          onClick={() => openDialog('usersAdd', { mode: 'add' })}
        >
          <span>Add User</span> <UserPlus size={18} />
        </Button>
      </Can>
    </div>
  )
}
