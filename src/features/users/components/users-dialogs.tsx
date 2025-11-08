import { UsersActionDialog } from './users-action-dialog'
import { UsersDeleteDialog } from './users-delete-dialog'
import { UsersInviteDialog } from './users-invite-dialog'
import { UsersBulkImportDialog } from './users-bulk-import-dialog'
import { useUsers } from './users-provider'

export function UsersDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useUsers()

  const handleCloseDialog = (dialogType: string) => {
    setOpen(dialogType as any)
    setTimeout(() => {
      setCurrentRow(null)
    }, 500)
  }

  return (
    <>
      <UsersActionDialog
        key='user-add'
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
        mode='add'
      />

      <UsersInviteDialog
        key='user-invite'
        open={open === 'invite'}
        onOpenChange={() => setOpen('invite')}
      />

      <UsersBulkImportDialog
        key='user-bulk-import'
        open={open === 'bulk-import'}
        onOpenChange={() => setOpen('bulk-import')}
      />

      {currentRow && (
        <>
          <UsersActionDialog
            key={`user-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={() => handleCloseDialog('edit')}
            currentRow={currentRow}
            mode='edit'
          />

          <UsersDeleteDialog
            key={`user-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={() => handleCloseDialog('delete')}
            currentRow={currentRow}
          />
        </>
      )}
    </>
  )
}
