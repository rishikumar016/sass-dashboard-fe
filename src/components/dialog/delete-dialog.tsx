import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type DeleteDialogProps = {
  dialogId?: string
  dialogData?: any
}

export function DeleteDialog({ dialogData: propData }: DeleteDialogProps = {}) {
  const { dialogData: contextData, openDialog, dialogs } = useDialog()

  // Use prop data if provided (for nested dialogs), otherwise use context
  // dialogData is now an array of all accumulated data
  const allDialogData = Array.isArray(contextData)
    ? contextData
    : contextData
      ? [contextData]
      : []
  const currentDialogIndex = dialogs.length - 1
  const currentDialogData =
    currentDialogIndex >= 0 && allDialogData.length > currentDialogIndex
      ? allDialogData[currentDialogIndex]
      : (propData ?? null)

  // Example: You can now open nested dialogs from within this dialog
  const handleOpenNestedDialog = () => {
    openDialog('deleteDialog', {
      title: `Nested Dialog #${dialogs.length + 1}`,
      description: `This is nested dialog #${dialogs.length + 1}. All previous data is preserved in the array.`,
      depth: dialogs.length + 1,
    })
  }

  return (
    <div className='space-y-4'>
      <DialogHeader>
        <DialogTitle className='text-base'>
          {currentDialogData?.title || `Dialog #${dialogs.length}`}
        </DialogTitle>
        <DialogDescription className='text-sm'>
          {currentDialogData?.description || 'No description'}
        </DialogDescription>
        <div className='text-muted-foreground bg-muted mt-2 rounded p-2 text-xs'>
          <p>
            <strong>Total dialogs:</strong> {dialogs.length}
          </p>
          <p>
            <strong>Accumulated data items:</strong> {allDialogData.length}
          </p>
          <details className='mt-2'>
            <summary className='cursor-pointer'>
              View all accumulated data
            </summary>
            <pre className='mt-2 max-h-32 overflow-auto text-[10px]'>
              {JSON.stringify(allDialogData, null, 2)}
            </pre>
          </details>
        </div>
      </DialogHeader>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant='ghost'>Cancel</Button>
        </DialogClose>
        <Button onClick={handleOpenNestedDialog} variant='outline'>
          Open Nested Dialog
        </Button>
        <Button>Remove</Button>
      </DialogFooter>
    </div>
  )
}
