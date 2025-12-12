import { useApi } from '@/api'
import { ModelsVendorQuotation } from 'client'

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

type AcceptQuotationsDialogProps = {
  dialogData?: {
    data: ModelsVendorQuotation
  }
}

export function AcceptQuotationsDialog({
  dialogData,
}: AcceptQuotationsDialogProps) {
  const { useAcceptQuotation } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: acceptQuotation, isPending: isAccepting } =
    useAcceptQuotation()

  const handleAccept = async () => {
    await acceptQuotation({
      path: {
        id: dialogData?.data.id ?? '',
      },
      body: {
        reason: '',
      },
    })
    closeDialog()
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Accept Quotation !</DialogTitle>
        <DialogDescription>
          Accept this quotation: {dialogData?.data.quotation_number}. You will
          be able to award the quotation after acceptance.
        </DialogDescription>
      </DialogHeader>

      <DialogFooter>
        <Button
          className='bg-green-600 hover:bg-green-700'
          type='button'
          onClick={handleAccept}
          disabled={isAccepting}
        >
          Accept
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
