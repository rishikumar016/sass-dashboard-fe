'use client'

import { useState } from 'react'
import { useApi } from '@/api'
import { ModelsUser } from '@varaha-erp/typescript-sdk'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type UserDeleteDialogProps = {
  dialogId?: string
  dialogData?: { user?: ModelsUser }
}

export function UsersDeleteDialog({
  dialogId,
  dialogData,
}: UserDeleteDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const [value, setValue] = useState('')
  const currentRow = dialogData?.user
  const { useDeleteUser } = useApi()
  const { mutateAsync: deleteUser } = useDeleteUser()
  if (!currentRow) return null

  const handleDelete = async () => {
    if (value.trim() !== currentRow.email) return

    await deleteUser({
      path: {
        id: currentRow.id || '',
      },
    })

   toast.success(`User ${currentRow.full_name} deleted successfully`)

    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }
  }

  return (
    <>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='space-y-2'>
          <DialogTitle className='text-destructive flex items-center gap-2 text-lg'>
            <AlertTriangle className='h-5 w-5' />
            Delete User
          </DialogTitle>
        </DialogHeader>

        <div className='space-y-4'>
          <p className='text-muted-foreground text-sm'>
            This will permanently remove{' '}
            <span className='text-foreground font-medium'>
              {currentRow.email}
            </span>{' '}
            from the system.
          </p>

          <p className='text-sm leading-relaxed'>
            Are you sure you want to delete{' '}
            <span className='font-semibold'>{currentRow.full_name}</span>?
          </p>

          <div className='space-y-2'>
            <Label htmlFor='confirm-email' className='text-sm'>
              Type email to confirm
            </Label>
            <Input
              id='confirm-email'
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder='Enter email address'
              className='font-mono text-sm'
              autoComplete='off'
            />
          </div>
        </div>

        <DialogFooter className='gap-2 sm:gap-2'>
          <Button
            type='button'
            variant='outline'
            onClick={() =>
              dialogId ? closeDialogById(dialogId) : closeDialog()
            }
          >
            Cancel
          </Button>
          <Button
            type='button'
            variant='destructive'
            onClick={handleDelete}
            disabled={value.trim() !== currentRow.email}
          >
            Delete User
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
