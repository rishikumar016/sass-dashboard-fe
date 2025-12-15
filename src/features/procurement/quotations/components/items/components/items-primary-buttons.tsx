import { getRouteApi, Link } from '@tanstack/react-router'
import { Box } from 'lucide-react'

import { Button } from '@/components/ui/button'

const route = getRouteApi('/_authenticated/procurement/quotations/$id/items/')

export function QuotationItemsPrimaryButtons() {
  const { id } = route.useParams()

  console.log(id)

  return (
    <div className='flex gap-2'>
      <Link
        to='/procurement/quotations/$id/items/add'
        params={{ id: id ?? '' }}
      >
        <Button className='space-x-1'>
          <span>Add Item</span>
          <Box size={18} />
        </Button>
      </Link>
    </div>
  )
}
