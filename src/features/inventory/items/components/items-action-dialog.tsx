'use client'

import { Package } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ModelsItem } from '@varaha-erp/typescript-sdk'
import { InventoryItemForm } from './item-form/inventory-item-form'

type ItemsActionDialogProps = {
  dialogId?: string
  dialogData?: {
    item?: ModelsItem
    mode?: 'add' | 'edit'
  }
}

export function ItemsActionDialog({
  dialogId,
  dialogData,
}: ItemsActionDialogProps) {
  const { closeDialog, closeDialogById } = useDialog()
  const currentRow = dialogData?.item
  const mode = dialogData?.mode || 'add'
  const isEdit = mode === 'edit' && !!currentRow
  const handleClose = () => {
    if (dialogId) {
      closeDialogById(dialogId)
    } else {
      closeDialog()
    }
  }

  return (
    <>
      <DialogContent className='flex max-h-[90vh] flex-col overflow-hidden sm:max-w-4xl'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-xl'>
            <Package className='h-5 w-5' />
            {isEdit ? 'Edit Item' : 'Add New Item'}
          </DialogTitle>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-1'>
          <InventoryItemForm
            item={currentRow}
            mode={mode}
            onSuccess={handleClose}
            allowStepNavigation={false}
          />
        </div>

        <DialogFooter className='gap-2'>
          <Button type='button' variant='outline' onClick={handleClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </>
  )
}
