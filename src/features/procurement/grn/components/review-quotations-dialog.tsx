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

type ReviewQuotationsDialogProps = {
  dialogData?: {
    data: ModelsVendorQuotation
  }
}

export function ReviewQuotationsDialog({
  dialogData,
}: ReviewQuotationsDialogProps) {
  const { useReviewQuotation } = useApi()
  const { closeDialog } = useDialog()

  const { mutateAsync: reviewQuotation, isPending: isReviewing } =
    useReviewQuotation()

  const handleReview = async () => {
    await reviewQuotation({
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
        <DialogTitle> Mark Quotation as Under Review !</DialogTitle>
        <DialogDescription>
          Review this quotation: {dialogData?.data.quotation_number}.
        </DialogDescription>
      </DialogHeader>

      <DialogFooter>
        <Button
          className='bg-green-600 text-white hover:bg-green-700'
          type='button'
          onClick={handleReview}
          disabled={isReviewing}
        >
          Mark as Under Review
        </Button>
        <DialogClose asChild>
          <Button type='button' variant='outline'>
            Close
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  )
}
