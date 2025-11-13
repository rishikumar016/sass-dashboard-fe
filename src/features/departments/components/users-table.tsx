import { useApi } from '@/api'
import { ModelsUser } from '@varaha-erp/typescript-sdk'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { callTypes } from '../data/data'
import { PredefinedRoles } from '../data/data'

export function DepartmentUsersTable({
  selectedDepartmentId,
}: {
  selectedDepartmentId: string
}) {
  const { useUsers } = useApi()
  const { data: usersData } = useUsers()

  const users: ModelsUser[] = Array.isArray(usersData?.data)
    ? (usersData.data as ModelsUser[])
    : []

  const filteredUsers = users.filter(
    (user) => user.department?.id === selectedDepartmentId
  )

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredUsers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className='py-8 text-center text-sm'>
                No users assigned to this department
              </TableCell>
            </TableRow>
          ) : (
            filteredUsers.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.full_name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <Badge variant='outline' className={cn('capitalize', PredefinedRoles.find((role) => role.value === user.role?.name)?.badgeClass)}>
                  {user.role?.name}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  variant='outline'
                  className={cn(
                    'capitalize',
                    callTypes.get(
                      user.status?.toLowerCase() as 'active' | 'inactive'
                    )
                  )}
                >
                  {user.status}
                </Badge>
              </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </>
  )
}
