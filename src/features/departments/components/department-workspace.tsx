import { useState } from 'react'
import { format } from 'date-fns'
import { useApi } from '@/api'
import { ModelsUser } from '@varaha-erp/typescript-sdk'
import {
  Activity,
  CalendarClock,
  Clock,
  MoveRight,
  Pencil,
  Plus,
  RefreshCw,
  UsersRound,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useDialog } from '@/context/dialog-context'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { callTypes } from '../data/data'
import { type DepartmentNode, type DepartmentUser } from '../utils/tree'
import { DepartmentUsersTable } from './users-table'

type DepartmentWorkspaceProps = {
  selectedNode: DepartmentNode | null
  stats: {
    totalDepartments: number
    activeDepartments: number
    averageDepth: number
  }
  onAddSubDepartment?: (node: DepartmentNode) => void
  onOpenReassign?: () => void
  onRefresh?: () => void
}

export function DepartmentWorkspace({
  selectedNode,
  stats,
  onAddSubDepartment,
  onOpenReassign,
  onRefresh,
}: DepartmentWorkspaceProps) {
  const [activeTab, setActiveTab] = useState('overview')

  const { openDialog } = useDialog()

  const handleEditDepartment = () => {
    if (selectedNode) {
      openDialog('departmentsEdit', {
        department: selectedNode,
        mode: 'edit',
        parentId: selectedNode.parentId,
      })
    }
  }

  if (!selectedNode) {
    return (
      <section className='border-border bg-muted/20 flex min-h-[540px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed text-center'>
        <UsersRound className='text-muted-foreground mb-3 size-10' />
        <h3 className='text-lg font-semibold'>Select a department</h3>
        <p className='text-muted-foreground mt-1 max-w-md text-sm'>
          Pick a department from the hierarchy to explore its structure,
          assignments, and activity history.
        </p>
      </section>
    )
  }

  return (
    <section className='border-border bg-card flex min-h-[540px] flex-1 flex-col gap-4 rounded-xl border p-4 lg:p-6'>
      <header className='flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between'>
        <div className='space-y-1'>
          <div className='flex flex-wrap items-center gap-3'>
            <h2 className='text-2xl font-semibold tracking-tight'>
              {selectedNode.name}
            </h2>
            {selectedNode.code ? (
              <span className='bg-muted text-muted-foreground rounded-md px-2 py-1 font-mono text-xs uppercase'>
                {selectedNode.code}
              </span>
            ) : null}
            <Badge
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium',
                selectedNode.isActive
                  ? callTypes.get('active')
                  : callTypes.get('inactive')
              )}
            >
              {selectedNode.isActive ? 'Active' : 'Inactive'}
            </Badge>
            <Badge
              variant='secondary'
              className='rounded-full px-3 py-1 text-xs font-medium'
            >
              Level {selectedNode.level}
            </Badge>
          </div>
          <p className='text-muted-foreground text-sm'>
            {selectedNode.path.join(' › ')}
          </p>
          {selectedNode.description ? (
            <p className='text-muted-foreground text-sm'>
              {selectedNode.description}
            </p>
          ) : (
            <p className='text-muted-foreground text-sm italic'>
              No description provided yet.
            </p>
          )}
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <Button
            variant='outline'
            className='gap-2'
            onClick={handleEditDepartment}
          >
            <Pencil className='size-4' />
          </Button>
          <Button
            variant='outline'
            className='gap-2'
            onClick={() => selectedNode && onAddSubDepartment?.(selectedNode)}
          >
            <Plus className='size-4' />
            Add sub-department
          </Button>
          <Button
            variant='outline'
            className='gap-2'
            onClick={() => onRefresh?.()}
            disabled={!onRefresh}
          >
            <RefreshCw className='size-4' />
            Refresh
          </Button>
          {onOpenReassign ? (
            <Button
              variant='default'
              className='gap-2'
              onClick={onOpenReassign}
            >
              <MoveRight className='size-4' />
              Reassign people
            </Button>
          ) : null}
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className='bg-muted/50 w-full justify-start overflow-x-auto p-1 sm:max-w-none'>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='people'>People</TabsTrigger>
          {/* <TabsTrigger value='availability'>Availability</TabsTrigger> */}
          <TabsTrigger value='audit'>Audit</TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='mt-4 space-y-4'>
          <OverviewTab node={selectedNode} stats={stats} />
        </TabsContent>

        <TabsContent value='people' className='mt-4 space-y-4'>
          <DepartmentUsersTable selectedDepartmentId={selectedNode.id} />
        </TabsContent>

        {/* <TabsContent value='availability' className='mt-4 space-y-4'>
          <AvailabilityTab
            matrix={availabilityMatrix.matrix}
            days={availabilityMatrix.days}
            shifts={availabilityMatrix.shifts}
            userCount={userCount}
          />
        </TabsContent> */}

        <TabsContent value='audit' className='mt-4 space-y-4'>
          <AuditTab node={selectedNode} />
        </TabsContent>
      </Tabs>
    </section>
  )
}

type OverviewTabProps = {
  node: DepartmentNode
  stats: DepartmentWorkspaceProps['stats']
}

function OverviewTab({ node, stats }: OverviewTabProps) {
  const lastUpdated = node.updatedAt
    ? format(new Date(node.updatedAt), 'PPpp')
    : 'Not available'
  const createdAt = node.createdAt
    ? format(new Date(node.createdAt), 'PPpp')
    : 'Not available'

  const { useUsers } = useApi()
  const { data: usersData } = useUsers()

  const users: ModelsUser[] = Array.isArray(usersData?.data)
    ? (usersData.data as ModelsUser[])
    : []

  const departmentUsers = users.filter(
    (user) => user.department?.id === node.id
  )

  return (
    <>
      <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
        <Card className='border-primary/20 bg-primary/5'>
          <CardContent className='pb-2'>
            <div className='flex flex-col gap-2'>
              <CardDescription>People assigned</CardDescription>
              <CardTitle className='flex items-baseline gap-2 text-3xl'>
                {departmentUsers.length}
                <span className='text-muted-foreground text-base font-normal'>
                  users
                </span>
              </CardTitle>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Organization snapshot</CardDescription>
            <CardTitle className='text-lg'>Totals</CardTitle>
          </CardHeader>
          <CardContent className='space-y-2 text-sm'>
            <div className='flex items-center justify-between'>
              <span>Total departments</span>
              <span className='font-medium'>{stats.totalDepartments}</span>
            </div>
            <div className='flex items-center justify-between'>
              <span>Active departments</span>
              <span className='font-medium'>{stats.activeDepartments}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardDescription>Lifecycle</CardDescription>
            <CardTitle className='text-lg'>Audit</CardTitle>
          </CardHeader>
          <CardContent className='text-muted-foreground space-y-2 text-sm'>
            <div className='flex items-center gap-2'>
              <CalendarClock className='text-primary size-4' />
              <div>
                <p className='text-foreground font-medium'>Created</p>
                <p>{createdAt}</p>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <Clock className='text-primary size-4' />
              <div>
                <p className='text-foreground font-medium'>Last updated</p>
                <p>{lastUpdated}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* <div className='grid gap-4 lg:grid-cols-2'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-lg'>Hierarchy</CardTitle>
            <CardDescription>
              {node.path.length > 1
                ? `Nested under ${node.path.slice(0, -1).join(' › ')}`
                : 'Root level department'}
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div className='flex flex-wrap gap-2'>
              {node.path.map((segment) => (
                <Badge
                  key={segment}
                  variant='secondary'
                  className='rounded-full px-3 py-1 text-xs'
                >
                  {segment}
                </Badge>
              ))}
            </div>
            <Separator />
            <div className='space-y-2 text-sm'>
              <div className='flex items-center justify-between'>
                <span>Depth level</span>
                <span className='font-medium'>{node.level}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span>Direct sub-departments</span>
                <span className='font-medium'>{node.children.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-lg'>Coverage preview</CardTitle>
            <CardDescription>
              Staffing levels for the upcoming week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AvailabilityGrid
              matrix={availabilityMatrix}
              days={availabilityDays}
              shifts={availabilityShifts}
            />
          </CardContent>
        </Card>
      </div> */}
    </>
  )
}

// type PeopleTabProps = {
//   users: DepartmentUser[]
// }

// function PeopleTab({ users }: PeopleTabProps) {
//   const [roleFilter, setRoleFilter] = useState<'all' | string>('all')
//   const [statusFilter, setStatusFilter] = useState<
//     'all' | DepartmentUser['status']
//   >('all')

//   const roles = useMemo(() => {
//     const unique = new Set<string>()
//     users.forEach((user) => unique.add(user.role))
//     return Array.from(unique)
//   }, [users])

//   const statuses: DepartmentUser['status'][] = [
//     'active',
//     'inactive',
//     'invited',
//     'suspended',
//   ]

//   const filteredUsers = useMemo(() => {
//     return users.filter((user) => {
//       const matchesRole = roleFilter === 'all' ? true : user.role === roleFilter
//       const matchesStatus =
//         statusFilter === 'all' ? true : user.status === statusFilter
//       return matchesRole && matchesStatus
//     })
//   }, [users, roleFilter, statusFilter])

//   return (
//     <Card>
//       <CardHeader className='flex flex-col gap-4 pb-2 sm:flex-row sm:items-center sm:justify-between'>
//         <div>
//           <CardTitle className='text-lg'>Assigned people</CardTitle>
//           <CardDescription>
//             {filteredUsers.length} of {users.length} shown
//           </CardDescription>
//         </div>

//         <div className='flex flex-wrap items-center gap-2'>
//           <select
//             value={roleFilter}
//             onChange={(event) => setRoleFilter(event.target.value)}
//             className='border-border bg-background h-9 rounded-md border px-3 text-sm'
//           >
//             <option value='all'>All roles</option>
//             {roles.map((role) => (
//               <option key={role} value={role}>
//                 {role}
//               </option>
//             ))}
//           </select>
//           <select
//             value={statusFilter}
//             onChange={(event) =>
//               setStatusFilter(
//                 event.target.value as
//                   | PeopleTabProps['users'][number]['status']
//                   | 'all'
//               )
//             }
//             className='border-border bg-background h-9 rounded-md border px-3 text-sm'
//           >
//             <option value='all'>All statuses</option>
//             {statuses.map((status) => (
//               <option key={status} value={status}>
//                 {status}
//               </option>
//             ))}
//           </select>
//         </div>
//       </CardHeader>

//       <CardContent className='p-0'>
//         <ScrollArea className='h-[320px]'>
//           <Table>
//             <TableHeader>
//               <TableRow>
//                 <TableHead>Name</TableHead>
//                 <TableHead>Email</TableHead>
//                 <TableHead>Role</TableHead>
//                 <TableHead>Status</TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               {filteredUsers.length === 0 ? (
//                 <TableRow>
//                   <TableCell colSpan={4} className='py-8 text-center text-sm'>
//                     No people match the selected filters.
//                   </TableCell>
//                 </TableRow>
//               ) : (
//                 filteredUsers.map((user) => (
//                   <TableRow key={user.id}>
//                     <TableCell>
//                       <div className='flex flex-col'>
//                         <span className='font-medium'>
//                           {user.firstName} {user.lastName}
//                         </span>
//                         <span className='text-muted-foreground text-xs'>
//                           @{user.username}
//                         </span>
//                       </div>
//                     </TableCell>
//                     <TableCell className='text-muted-foreground text-sm'>
//                       {user.email}
//                     </TableCell>
//                     <TableCell className='capitalize'>{user.role}</TableCell>
//                     <TableCell>
//                       <Badge
//                         variant='outline'
//                         className={cn(
//                           'rounded-full px-2 py-1 text-[11px]',
//                           statusVariant(user.status)
//                         )}
//                       >
//                         {user.status}
//                       </Badge>
//                     </TableCell>
//                   </TableRow>
//                 ))
//               )}
//             </TableBody>
//           </Table>
//         </ScrollArea>
//       </CardContent>
//     </Card>
//   )
// }

// type AvailabilityTabProps = {
//   matrix: number[][]
//   days: string[]
//   shifts: string[]
//   userCount: number
// }

// function AvailabilityTab({
//   matrix,
//   days,
//   shifts,
//   userCount,
// }: AvailabilityTabProps) {
//   return (
//     <div className='grid gap-4 lg:grid-cols-[minmax(240px,280px)_1fr]'>
//       <Card className='h-full'>
//         <CardHeader>
//           <CardTitle className='text-lg'>Summary</CardTitle>
//           <CardDescription>Staffing readiness at a glance</CardDescription>
//         </CardHeader>
//         <CardContent className='space-y-4 text-sm'>
//           <div className='flex items-center justify-between'>
//             <span>Assigned people</span>
//             <span className='font-medium'>{userCount}</span>
//           </div>
//           <div className='flex items-center justify-between'>
//             <span>Shift coverage</span>
//             <span className='font-medium'>
//               {coverageRating(matrix)} / {shifts.length * days.length}
//             </span>
//           </div>
//           <Separator />
//           <div className='flex items-start gap-2 rounded-lg border border-yellow-200 bg-yellow-50/70 p-3 text-xs text-yellow-900 dark:border-yellow-900/40 dark:bg-yellow-950/40 dark:text-yellow-100'>
//             <AlertTriangle className='mt-[2px] size-4' />
//             <p>
//               Coverage scores are illustrative for design validation. Connect to
//               workforce planning APIs to display live data.
//             </p>
//           </div>
//         </CardContent>
//       </Card>

//       <Card className='h-full'>
//         <CardHeader>
//           <CardTitle className='text-lg'>Week overview</CardTitle>
//           <CardDescription>
//             Higher intensity indicates better shift coverage
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <AvailabilityGrid matrix={matrix} days={days} shifts={shifts} />
//         </CardContent>
//       </Card>
//     </div>
//   )
// }

type AuditTabProps = {
  node: DepartmentNode
}

function AuditTab({ node }: AuditTabProps) {
  const events = [
    {
      title: 'Department created',
      icon: <Plus className='text-primary size-4' />,
      timestamp: node.createdAt ? new Date(node.createdAt) : null,
      description: node.createdAt
        ? `Created on ${format(new Date(node.createdAt), 'PPpp')}`
        : 'Creation date not captured.',
    },
    {
      title: 'Last updated',
      icon: <RefreshCw className='text-primary size-4' />,
      timestamp: node.updatedAt ? new Date(node.updatedAt) : null,
      description: node.updatedAt
        ? `Last updated on ${format(new Date(node.updatedAt), 'PPpp')}`
        : 'No updates recorded yet.',
    },
    {
      title: 'Usage insights',
      icon: <Activity className='text-primary size-4' />,
      timestamp: null,
      description:
        'Connect analytics to track productivity, headcount trends, and downstream impact.',
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>Activity timeline</CardTitle>
        <CardDescription>
          Key lifecycle events and suggestions for next steps
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className='border-border relative space-y-6 border-s border-dashed pl-6'>
          {events.map((event) => (
            <li key={event.title} className='relative'>
              <span className='border-border bg-card absolute top-1 -left-[37px] flex size-6 items-center justify-center rounded-full border'>
                {event.icon}
              </span>
              <div className='flex flex-col gap-1'>
                <div className='flex items-center gap-2 text-sm font-medium'>
                  {event.title}
                  {event.timestamp ? (
                    <Badge variant='secondary' className='gap-1 rounded-full'>
                      <Clock className='size-3.5' />
                      {format(event.timestamp, 'PP')}
                    </Badge>
                  ) : null}
                </div>
                <p className='text-muted-foreground text-sm'>
                  {event.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}

type AvailabilityGridProps = {
  matrix: number[][]
  days: string[]
  shifts: string[]
}

function AvailabilityGrid({ matrix, days, shifts }: AvailabilityGridProps) {
  return (
    <div className='overflow-x-auto'>
      <table className='w-full min-w-[420px] border-separate border-spacing-1 text-center text-xs'>
        <thead>
          <tr>
            <th className='bg-muted text-muted-foreground min-w-[90px] rounded-lg px-3 py-2 text-left font-medium'>
              Shift
            </th>
            {days.map((day) => (
              <th
                key={day}
                className='bg-muted text-muted-foreground rounded-lg px-3 py-2 font-medium'
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, rowIndex) => (
            <tr key={shifts[rowIndex]}>
              <td className='bg-muted text-muted-foreground rounded-lg px-3 py-2 text-left font-medium'>
                {shifts[rowIndex]}
              </td>
              {row.map((value, columnIndex) => (
                <td key={`${rowIndex}-${columnIndex}`}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className={cn(
                          'mx-auto flex size-10 items-center justify-center rounded-md text-xs font-medium text-white transition-colors',
                          coverageClass(value)
                        )}
                      >
                        {value}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side='top'>
                      Coverage score {value} / 6
                    </TooltipContent>
                  </Tooltip>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function coverageClass(value: number) {
  if (value >= 5) return 'bg-emerald-500/90'
  if (value >= 3) return 'bg-amber-500/90'
  return 'bg-rose-500/90'
}

function coverageRating(matrix: number[][]) {
  let sum = 0
  matrix.forEach((row) => {
    row.forEach((cell) => {
      sum += cell
    })
  })
  return sum
}

function statusVariant(status: DepartmentUser['status']) {
  switch (status) {
    case 'active':
      return 'border-emerald-200 text-emerald-600 dark:border-emerald-900/60 dark:text-emerald-300'
    case 'inactive':
      return 'border-slate-200 text-slate-600 dark:border-slate-900/60 dark:text-slate-300'
    case 'invited':
      return 'border-blue-200 text-blue-600 dark:border-blue-900/60 dark:text-blue-300'
    case 'suspended':
      return 'border-rose-200 text-rose-600 dark:border-rose-900/60 dark:text-rose-300'
    default:
      return ''
  }
}
