import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function GrnsPrimaryButtons() {
  return (
    <div className='flex gap-2'>
      <Can permission='grn:create'>
        <Button className='space-x-1' asChild>
          <Link to='/procurement/grns/add' search={(prev) => ({ ...prev })}>
            <span>Create GRNs</span>
            <Plus size={18} />
          </Link>
        </Button>
      </Can>
    </div>
  )
}
