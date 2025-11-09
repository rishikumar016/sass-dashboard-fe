import { UserPlus, Upload } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import { usePermissions } from '@/hooks/use-permissions'

export function UsersPrimaryButtons() {
  const { openDialog } = useDialog()
  const permissions = usePermissions()

  const canAddUser = permissions.can('user:create')
  const canBulkImport = permissions.canAll(['user:create', 'user:update'])

  if (!canAddUser && !canBulkImport) {
    return null
  }

  return (
    <div className='flex gap-2'>
      {canBulkImport && (
        <Button
          variant='outline'
          className='space-x-1'
          onClick={() => openDialog('usersBulkImport')}
        >
          <span>Bulk Import</span> <Upload size={18} />
        </Button>
      )}
      {canAddUser && (
        <Button
          className='space-x-1'
          onClick={() => openDialog('usersAdd', { mode: 'add' })}
        >
          <span>Add User</span> <UserPlus size={18} />
        </Button>
      )}
    </div>
  )
}
