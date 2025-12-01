import { CheckCircle, XCircle, FileDown, Trash2 } from 'lucide-react'
import { Table } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

interface DataTableBulkActionsProps<TData> {
  table: Table<TData>
}

export function DataTableBulkActions<TData>({
  table,
}: DataTableBulkActionsProps<TData>) {
  const selectedRows = table.getFilteredSelectedRowModel().rows

  if (selectedRows.length === 0) {
    return null
  }

  const allDraft = selectedRows.every(
    (row: any) => row.original.status === 'DRAFT'
  )
  const allPending = selectedRows.every(
    (row: any) => row.original.status === 'PENDING'
  )

  return (
    <div className='flex items-center gap-2'>
      <span className='text-sm text-muted-foreground'>
        {selectedRows.length} selected
      </span>

      {allPending && (
        <>
          <Can permission='material_request:approve'>
            <Button size='sm' variant='outline' className='h-8 gap-1'>
              <CheckCircle className='h-3.5 w-3.5' />
              Approve Selected
            </Button>
          </Can>
          <Can permission='material_request:reject'>
            <Button size='sm' variant='outline' className='h-8 gap-1'>
              <XCircle className='h-3.5 w-3.5' />
              Reject Selected
            </Button>
          </Can>
        </>
      )}

      <Button size='sm' variant='outline' className='h-8 gap-1'>
        <FileDown className='h-3.5 w-3.5' />
        Export Selected
      </Button>

      {allDraft && (
        <Can permission='material_request:delete'>
          <Button
            size='sm'
            variant='outline'
            className='h-8 gap-1 text-destructive hover:text-destructive'
          >
            <Trash2 className='h-3.5 w-3.5' />
            Delete Selected
          </Button>
        </Can>
      )}
    </div>
  )
}
