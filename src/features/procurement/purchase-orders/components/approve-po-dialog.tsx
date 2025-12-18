import { useApi } from '@/api'
import { ModelsPurchaseOrder } from 'client/types.gen'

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

type ApprovePoDialogProps = {
  dialogData?: {
    data: ModelsPurchaseOrder
  }
}

export function ApprovePoDialog({ dialogData }: ApprovePoDialogProps) {
  const { useApprovePurchaseOrder } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: approvePo, isPending: isApproving } =
    useApprovePurchaseOrder()

  const handleApprove = async () => {
    await approvePo({
      path: {
        id: dialogData?.data.id ?? '',
      },
      body: {
        notes: '',
      },
    })
    closeDialog()
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Approve Purchase Order !</DialogTitle>
        <DialogDescription>
          Approve this purchase order: {dialogData?.data.po_number}.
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
