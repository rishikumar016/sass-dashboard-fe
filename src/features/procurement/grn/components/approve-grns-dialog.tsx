import { useApi } from '@/api'
import { ModelsGoodsReceiptNote } from 'client'

import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type ApproveGrnsDialogProps = {
  dialogData?: {
    data: ModelsGoodsReceiptNote
  }
}

export function ApproveGrnsDialog({ dialogData }: ApproveGrnsDialogProps) {
  const { useApproveGrn } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: approveGrn, isPending: isApproving } = useApproveGrn()

  const handleApprove = async () => {
    await approveGrn({
      path: {
        id: dialogData?.data.id ?? '',
      },
    })
    closeDialog()
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Approve GRN !</DialogTitle>
        <DialogDescription>
          Approve this GRN: {dialogData?.data.grn_number}. You will be able to
          update the stock after approval.
        </DialogDescription>
      </DialogHeader>

      <DialogFooter>
        <Button
          className='bg-green-600 hover:bg-green-700'
          type='button'
          onClick={handleApprove}
          disabled={isApproving}
        >
          Approve
        </Button>
        <DialogClose asChild>
          <Button type='button' variant='outline'>
            Cancel
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  )
}
