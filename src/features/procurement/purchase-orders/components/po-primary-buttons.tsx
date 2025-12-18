import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function PurchaseOrderPrimaryButtons() {
  return (
    <div className='flex gap-2'>
      <Can permission='purchase-order:create'>
        <Button className='space-x-1' asChild>
          <Link
            to='/procurement/purchase-orders/add'
            search={(prev) => ({ ...prev })}
          >
            <span>Create Purchase Order</span>
            <Plus size={18} />
          </Link>
        </Button>
      </Can>
    </div>
  )
}
