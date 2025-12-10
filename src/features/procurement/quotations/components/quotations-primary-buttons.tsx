import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function QuotationsPrimaryButtons() {
  return (
    <div className='flex gap-2'>
      <Can permission='quotation:create'>
        <Button className='space-x-1' asChild>
          <Link
            to='/procurement/quotations/add'
            search={(prev) => ({ ...prev })}
          >
            <span>Create Quotation</span>
            <Plus size={18} />
          </Link>
        </Button>
      </Can>
    </div>
  )
}
