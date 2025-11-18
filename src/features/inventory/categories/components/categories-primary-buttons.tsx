import { FolderTree } from 'lucide-react'
import { useDialog } from '@/context/dialog-context'
import { Button } from '@/components/ui/button'
import { Can } from '@/components/auth/can'

export function CategoriesPrimaryButtons() {
  const { openDialog } = useDialog()

  return (
    <div className='flex gap-2'>
      <Can permission='item:create'>
        <Button
          className='space-x-1'
          onClick={() => openDialog('categoriesAdd', { mode: 'add' })}
        >
          <span>Add Category</span> <FolderTree size={18} />
        </Button>
      </Can>
    </div>
  )
}
