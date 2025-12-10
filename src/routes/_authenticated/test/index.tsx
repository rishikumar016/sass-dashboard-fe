/* eslint-disable no-use-before-define */
import { createFileRoute } from '@tanstack/react-router'
import { useApi } from '@/api'

// import { useRoles } from '@/api/others/roles-query'
import { DialogProvider, useDialog } from '@/context/dialog-context'
import { DialogHandler } from '@/components/dialog/dialog-handler'
import { UserRegistrationExample } from '@/components/stepper-form/examples'
import { ArtifactMoldManagement } from '@/features/artifact-molds/ui'
import { ReorderManagementPage } from '@/features/inventory/reorder'
import { MaterialRequests } from '@/features/procurement/material-requests'

export const Route = createFileRoute('/_authenticated/test/')({
  component: MaterialRequests,
})

function RouteComponent() {
  return (
    <DialogProvider>
      <DialogHandler />
      <div className='flex min-h-[500vh] flex-col gap-4 overflow-y-auto'>
        <ArtifactMoldManagement />
      </div>
    </DialogProvider>
  )
}

const Test = () => {
  const { openDialog } = useDialog()
  const { useUser, useUpdateCurrentUser, useUpdateUser, useDepartments } =
    useApi()
  const { data: user, refetch } = useUser()
  const { mutate: updateCurrentUserMutation } = useUpdateCurrentUser()
  const { mutate: updateUserMutation } = useUpdateUser()
  const { data: departments } = useDepartments()
  console.log('Departments:', departments)
  // Fetch roles using TanStack Query
  // const { data: rolesData } = useRoles()

  // // Get the current user from the loader data
  // const { user: currentUser } = useLoaderData({ from: '/_authenticated' })

  // console.log('Current User:', currentUser)
  // console.log(
  //   'Roles Data:',
  //   rolesData?.data.map((role) => role.name)
  // )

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
          <button
            className='mb-4 w-full rounded bg-blue-600 py-2 text-white'
            onClick={() => refetch()}
          >
            Refetch User
          </button>

          <button
            className='mb-4 w-full rounded bg-blue-600 py-2 text-white'
            onClick={() =>
              updateUserMutation({
                body: {
                  full_name: 'John Doe',
                },
                path: {
                  id: 'e65bf22f-284a-4688-9572-dcb9e5076ab2',
                },
              })
            }
          >
            Update User
          </button>
          <button
            className='mb-4 w-full rounded bg-blue-600 py-2 text-white'
            onClick={() =>
              updateCurrentUserMutation({
                body: {
                  full_name: 'John Doe',
                },
                path: {
                  id: user?.data?.id ?? '',
                },
              })
            }
          >
            Update Current User (use mutation)
          </button>
        </div>
      </div>
    </div>
  )
}
