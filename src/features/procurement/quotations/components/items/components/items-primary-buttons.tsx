import { getRouteApi, Link } from '@tanstack/react-router'
import { Box } from 'lucide-react'

import { Button } from '@/components/ui/button'

const route = getRouteApi(
  '/_authenticated/procurement/purchase-orders/$id/lines/'
)

export function PurchaseOrderLinesPrimaryButtons() {
  const { id } = route.useParams()

  console.log(id)

  return (
    <div className='flex gap-2'>
      <Link
        to='/procurement/purchase-orders/$id/lines/add'
        params={{ id: id ?? '' }}
      >
        <Button className='space-x-1'>
          <span>Add Line</span>
          <Box size={18} />
        </Button>
      </Link>
    </div>
  )
}
