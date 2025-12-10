import { Building2 } from 'lucide-react'

import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function DepartmentsPrimaryButtons() {
  const { openDialog } = useDialog()

  return (
    <div className='flex gap-2'>
      {/* <Can permissions={['department:create', 'department:update']}>
        <Button
          variant='outline'
          className='space-x-1'
          // onClick={() => openDialog('departmentsBulkImport')}
        >
          <span>Bulk Import</span> <Upload size={18} />
        </Button>
      </Can> */}
      <Can permission='department:create'>
        <Button
          className='space-x-1'
          onClick={() => openDialog('departmentsAdd', { mode: 'add' })}
        >
          <span>Add Department</span> <Building2 size={18} />
        </Button>
      </Can>
    </div>
  )
}
