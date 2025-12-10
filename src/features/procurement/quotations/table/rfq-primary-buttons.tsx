import { Link } from '@tanstack/react-router'
import { FileText, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function MaterialRequestPrimaryButtons() {
  return (
    <div className='flex gap-2'>
      <Can permission='material_request:read'>
        <Button variant='outline' className='space-x-1' asChild>
          <Link
            to='/procurement/material-request'
            search={{ tab: 'my-requests' }}
          >
            <span>My Requests</span>
            <FileText size={18} />
          </Link>
        </Button>
      </Can>
      <Can permission='material_request:create'>
        <Button className='space-x-1' asChild>
          <Link
            to='/procurement/material-request/add'
            search={(prev) => ({ ...prev })}
          >
            <span>Create Request</span>
            <Plus size={18} />
          </Link>
        </Button>
      </Can>
    </div>
  )
}
