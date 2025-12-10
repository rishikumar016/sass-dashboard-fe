import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  type Row,
} from '@tanstack/react-table'
// import { useApi } from '@/api'
import { ModelsUser } from 'client'

// import { Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getStatusBadgeClass } from '@/constants/status-styles'
import { useSheet } from '@/context/sheet-context'
import { Badge } from '@/components/ui/badge'
// import { Button } from '@/components/ui/button'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function UserListSheet() {
  const { sheetData } = useSheet()
  // const { useUpdateUser } = useApi()
  // const { mutateAsync: updateUser } = useUpdateUser()

  const usersColumns = [
    {
      header: 'Name',
      accessorKey: 'full_name',
    },
    {
      header: 'Email',
      accessorKey: 'email',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      accessorFn: (row: ModelsUser) => row.status?.toLowerCase(),
      cell: ({ row }: { row: Row<ModelsUser> }) => {
        const status = row.getValue('status') as string | undefined
        const badgeColor = getStatusBadgeClass(status)

        return (
          <div className='flex space-x-2'>
            <Badge variant='outline' className={cn('capitalize', badgeColor)}>
              {status as string}
            </Badge>
          </div>
        )
      },
    },
    // {
    //   id: 'actions',
    //   header: 'Actions',
    //   cell: ({ row }: { row: Row<ModelsUser> }) => {
    //     // Remove the user from the department
    //     const handleRemoveUser = () => {
    //       if (!row.original.id) return
    //       updateUser({
    //         path: {
    //           id: row.original.id,
    //         },
    //         body: {
    //           department_id: undefined,
    //         },
    //       })
    //     }
    //     return (
    //       <Button
    //         variant='ghost'
    //         size='icon'
    //         title='Remove user'
    //         onClick={handleRemoveUser}
    //       >
    //         <Trash2 className='h-4 w-4 text-red-500' />
    //       </Button>
    //     )
    //   },
    // },
  ]

  // first filter the usersData by the department id
  const filteredUsersData = sheetData?.usersData?.filter(
    (user: ModelsUser) => user.department?.id === sheetData?.departmentId
  )

  const table = useReactTable({
    data: filteredUsersData,
    columns: usersColumns as ColumnDef<ModelsUser>[],
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className='w-full'>
      <DialogTitle className='text-2xl font-bold'>User List</DialogTitle>
      <DialogDescription className='text-sm text-gray-500'>
        List of users in this department.
      </DialogDescription>
      <Separator className='my-4' />
      <div className='overflow-hidden rounded-md border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className='group/row'>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      className={cn(
                        'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                        header.column.columnDef.meta?.className,
                        header.column.columnDef.meta?.thClassName
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className='group/row'
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        'bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
                        cell.column.columnDef.meta?.className,
                        cell.column.columnDef.meta?.tdClassName
                      )}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={usersColumns.length}
                  className='h-24 text-center'
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
