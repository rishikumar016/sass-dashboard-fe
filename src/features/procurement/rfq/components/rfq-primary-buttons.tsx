import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function RfqPrimaryButtons() {
  return (
    <div className='flex gap-2'>
      <Can permission='rfq:create'>
        <Button className='space-x-1' asChild>
          <Link to='/procurement/rfqs/add' search={(prev) => ({ ...prev })}>
            <span>Create RFQ</span>
            <Plus size={18} />
          </Link>
        </Button>
      </Can>
    </div>
  )
}
