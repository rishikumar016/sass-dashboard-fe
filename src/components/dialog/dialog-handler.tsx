'use client'

import { cn } from '@/lib/utils'
import { useDialog } from '@/context/dialog-context'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { DeleteDialog } from '@/components/dialog/delete-dialog'
import React from 'react'

export type DialogType = 'deleteDialog'

type DialogContentComponents = {
  [type in DialogType]: React.ComponentType<{ dialogId?: string; dialogData?: any }>
}

const dialogContentComponents: DialogContentComponents = {
  deleteDialog: DeleteDialog,
}

export const DialogHandler = () => {
  const { dialogs, closeDialog, closeDialogById } = useDialog()

  if (dialogs.length === 0) return null

  return (
    <>
      {dialogs.map((dialog, index) => {
        const DialogContentComponent =
          dialogContentComponents[dialog.type as DialogType]

        return (
          <Dialog
            key={dialog.id}
            open={true}
            onOpenChange={() => {
              if (index === dialogs.length - 1) {
                closeDialog()
              } else {
                closeDialogById(dialog.id)
              }
            }}
          >
            <DialogContent
              className={cn(
                'w-full max-w-xl px-4',
                dialog.fullScreen && 'max-w-full h-screen max-h-screen'
              )}
              style={{
                zIndex: 50 + index * 10,
              }}
            >
              {DialogContentComponent && (
                <div className='m-3 max-h-[700px] overflow-y-auto'>
                  <DialogContentComponent
                    dialogId={dialog.id}
                    dialogData={dialog.data}
                  />
                </div>
              )}
            </DialogContent>
          </Dialog>
        )
      })}
    </>
  )
}
