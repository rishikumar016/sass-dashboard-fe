/* eslint-disable no-use-before-define */
import { createFileRoute } from '@tanstack/react-router'
import { useUsers } from '@/api/queries/user-query'
import { DialogProvider, useDialog } from '@/context/dialog-context'
import { DialogHandler } from '@/components/dialog/dialog-handler'

export const Route = createFileRoute('/_authenticated/test/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <DialogProvider>
      <DialogHandler />
      <Test />
    </DialogProvider>
  )
}

const Test = () => {
  const { openDialog } = useDialog()
  
  const { data: users, error } = useUsers()
  console.log(users)
  console.log(error)
  function openDemoDialog() {
    openDialog('deleteDialog', {
      title: 'Delete file',
      description:
        'This action cannot be undone. Opening this will also allow nested dialogs from within.',
      file: { id: '1', name: 'report.pdf', path: '/docs/report.pdf' },
    })
  }

  return (
    <div className='flex h-screen items-center justify-center'>
      <div className='shadow-offset dark:shadow-offset-dark w-[360px] border p-6'>
        <div className='p-4'>
          <h1 className='mb-4 text-2xl font-bold'>Login Test</h1>
          <button
            className='mb-4 w-full rounded bg-blue-600 py-2 text-white'
            onClick={openDemoDialog}
          >
            Open Dialog Demo
          </button>
        </div>
      </div>
    </div>
  )
}
