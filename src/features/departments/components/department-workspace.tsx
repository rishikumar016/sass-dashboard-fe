import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  Clock,
  MoveRight,
  Plus,
  RefreshCw,
  UsersRound,
} from 'lucide-react'
import { format } from 'date-fns'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import {
  type DepartmentNode,
  type DepartmentUser,
  generateAvailabilityMatrix,
} from '../utils/tree'
import { callTypes } from '../data/data'

type DepartmentWorkspaceProps = {
  selectedNode: DepartmentNode | null
  userCounts: Map<string, number>
  usersByDepartment: Map<string, DepartmentUser[]>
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
  userCounts,
  usersByDepartment,
  stats,
  onAddSubDepartment,
  onOpenReassign,
  onRefresh,
}: DepartmentWorkspaceProps) {
  const [activeTab, setActiveTab] = useState('overview')

  if (!selectedNode) {
    return (
      <section className='flex min-h-[540px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center'>
        <UsersRound className='mb-3 size-10 text-muted-foreground' />
        <h3 className='text-lg font-semibold'>Select a department</h3>
        <p className='mt-1 max-w-md text-sm text-muted-foreground'>
          Pick a department from the hierarchy to explore its structure,
          assignments, and activity history.
        </p>
      </section>
    )
  }

  const userCount = userCounts.get(selectedNode.id) ?? 0
  const assignedUsers = usersByDepartment.get(selectedNode.id) ?? []
  const availabilityMatrix = generateAvailabilityMatrix(selectedNode.id)

  return (
    <section className='flex min-h-[540px] flex-1 flex-col gap-4 rounded-xl border border-border bg-card p-4 lg:p-6'>
      <header className='flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between'>
        <div className='space-y-1'>
          <div className='flex flex-wrap items-center gap-3'>
            <h2 className='text-2xl font-semibold tracking-tight'>
              {selectedNode.name}
            </h2>
            {selectedNode.code ? (
              <span className='rounded-md bg-muted px-2 py-1 font-mono text-xs uppercase text-muted-foreground'>
                {selectedNode.code}
              </span>
            ) : null}
            <Badge
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium',
                selectedNode.isActive ? callTypes.get('active') : callTypes.get('inactive')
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
          <p className='text-sm text-muted-foreground'>
            {selectedNode.path.join(' › ')}
          </p>
          {selectedNode.description ? (
            <p className='text-sm text-muted-foreground'>
              {selectedNode.description}
            </p>
          ) : (
            <p className='text-sm text-muted-foreground italic'>
              No description provided yet.
            </p>
          )}
        </div>
        <div className='flex flex-wrap items-center gap-2'>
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
            <Button variant='default' className='gap-2' onClick={onOpenReassign}>
              <MoveRight className='size-4' />
              Reassign people
            </Button>
          ) : null}
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className='w-full justify-start overflow-x-auto bg-muted/50 p-1 sm:max-w-none'>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='people'>People</TabsTrigger>
          <TabsTrigger value='availability'>Availability</TabsTrigger>
          <TabsTrigger value='audit'>Audit</TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='mt-4 space-y-4'>
          <OverviewTab
            node={selectedNode}
            userCount={userCount}
            stats={stats}
            availabilityMatrix={availabilityMatrix.matrix}
            availabilityDays={availabilityMatrix.days}
            availabilityShifts={availabilityMatrix.shifts}
          />
        </TabsContent>

        <TabsContent value='people' className='mt-4 space-y-4'>
          <PeopleTab users={assignedUsers} />
        </TabsContent>

        <TabsContent value='availability' className='mt-4 space-y-4'>
          <AvailabilityTab
            matrix={availabilityMatrix.matrix}
            days={availabilityMatrix.days}
            shifts={availabilityMatrix.shifts}
            userCount={userCount}
          />
        </TabsContent>

        <TabsContent value='audit' className='mt-4 space-y-4'>
          <AuditTab node={selectedNode} />
        </TabsContent>
      </Tabs>
    </section>
  )
}

type OverviewTabProps = {
  node: DepartmentNode
  userCount: number
  stats: DepartmentWorkspaceProps['stats']
  availabilityMatrix: number[][]
  availabilityDays: string[]
  availabilityShifts: string[]
}

function OverviewTab({
  node,
  userCount,
  stats,
  // availabilityMatrix,
  // availabilityDays,
  // availabilityShifts,
}: OverviewTabProps) {
  const lastUpdated = node.updatedAt
    ? format(new Date(node.updatedAt), 'PPpp')
    : 'Not available'
  const createdAt = node.createdAt
    ? format(new Date(node.createdAt), 'PPpp')
    : 'Not available'

  return (
    <>
      <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
        <Card className='border-primary/20 bg-primary/5'>
          <CardHeader className='pb-2'>
            <CardDescription>People assigned</CardDescription>
            <CardTitle className='flex items-baseline gap-2 text-3xl'>
              {userCount}
              <span className='text-base font-normal text-muted-foreground'>
                users
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className='flex items-center justify-between text-sm text-muted-foreground'>
            <span>Avg. depth across organization</span>
            <span>{stats.averageDepth.toFixed(1)}</span>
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
          <CardContent className='space-y-2 text-sm text-muted-foreground'>
            <div className='flex items-center gap-2'>
              <CalendarClock className='size-4 text-primary' />
              <div>
                <p className='font-medium text-foreground'>Created</p>
                <p>{createdAt}</p>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <Clock className='size-4 text-primary' />
              <div>
                <p className='font-medium text-foreground'>Last updated</p>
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

type PeopleTabProps = {
  users: DepartmentUser[]
}

function PeopleTab({ users }: PeopleTabProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | string>('all')
  const [statusFilter, setStatusFilter] = useState<
    'all' | DepartmentUser['status']
  >('all')

  const roles = useMemo(() => {
    const unique = new Set<string>()
    users.forEach((user) => unique.add(user.role))
    return Array.from(unique)
  }, [users])

  const statuses: DepartmentUser['status'][] = [
    'active',
    'inactive',
    'invited',
    'suspended',
  ]

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesRole =
        roleFilter === 'all' ? true : user.role === roleFilter
      const matchesStatus =
        statusFilter === 'all' ? true : user.status === statusFilter
      return matchesRole && matchesStatus
    })
  }, [users, roleFilter, statusFilter])

  return (
    <Card>
      <CardHeader className='flex flex-col gap-4 pb-2 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <CardTitle className='text-lg'>Assigned people</CardTitle>
          <CardDescription>
            {filteredUsers.length} of {users.length} shown
          </CardDescription>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className='h-9 rounded-md border border-border bg-background px-3 text-sm'
          >
            <option value='all'>All roles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as PeopleTabProps['users'][number]['status'] | 'all')
            }
            className='h-9 rounded-md border border-border bg-background px-3 text-sm'
          >
            <option value='all'>All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </CardHeader>

      <CardContent className='p-0'>
        <ScrollArea className='h-[320px]'>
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
                    No people match the selected filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className='flex flex-col'>
                        <span className='font-medium'>
                          {user.firstName} {user.lastName}
                        </span>
                        <span className='text-xs text-muted-foreground'>
                          @{user.username}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className='text-sm text-muted-foreground'>
                      {user.email}
                    </TableCell>
                    <TableCell className='capitalize'>{user.role}</TableCell>
                    <TableCell>
                      <Badge
                        variant='outline'
                        className={cn(
                          'rounded-full px-2 py-1 text-[11px]',
                          statusVariant(user.status)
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
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

type AvailabilityTabProps = {
  matrix: number[][]
  days: string[]
  shifts: string[]
  userCount: number
}

function AvailabilityTab({
  matrix,
  days,
  shifts,
  userCount,
}: AvailabilityTabProps) {
  return (
    <div className='grid gap-4 lg:grid-cols-[minmax(240px,280px)_1fr]'>
      <Card className='h-full'>
        <CardHeader>
          <CardTitle className='text-lg'>Summary</CardTitle>
          <CardDescription>Staffing readiness at a glance</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4 text-sm'>
          <div className='flex items-center justify-between'>
            <span>Assigned people</span>
            <span className='font-medium'>{userCount}</span>
          </div>
          <div className='flex items-center justify-between'>
            <span>Shift coverage</span>
            <span className='font-medium'>
              {coverageRating(matrix)} / {shifts.length * days.length}
            </span>
          </div>
          <Separator />
          <div className='flex items-start gap-2 rounded-lg border border-yellow-200 bg-yellow-50/70 p-3 text-xs text-yellow-900 dark:border-yellow-900/40 dark:bg-yellow-950/40 dark:text-yellow-100'>
            <AlertTriangle className='mt-[2px] size-4' />
            <p>
              Coverage scores are illustrative for design validation. Connect to
              workforce planning APIs to display live data.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className='h-full'>
        <CardHeader>
          <CardTitle className='text-lg'>Week overview</CardTitle>
          <CardDescription>
            Higher intensity indicates better shift coverage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AvailabilityGrid matrix={matrix} days={days} shifts={shifts} />
        </CardContent>
      </Card>
    </div>
  )
}

type AuditTabProps = {
  node: DepartmentNode
}

function AuditTab({ node }: AuditTabProps) {
  const events = [
    {
      title: 'Department created',
      icon: <Plus className='size-4 text-primary' />,
      timestamp: node.createdAt ? new Date(node.createdAt) : null,
      description: node.createdAt
        ? `Created on ${format(new Date(node.createdAt), 'PPpp')}`
        : 'Creation date not captured.',
    },
    {
      title: 'Last updated',
      icon: <RefreshCw className='size-4 text-primary' />,
      timestamp: node.updatedAt ? new Date(node.updatedAt) : null,
      description: node.updatedAt
        ? `Last updated on ${format(new Date(node.updatedAt), 'PPpp')}`
        : 'No updates recorded yet.',
    },
    {
      title: 'Usage insights',
      icon: <Activity className='size-4 text-primary' />,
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
        <ol className='relative space-y-6 border-s border-dashed border-border pl-6'>
          {events.map((event) => (
            <li key={event.title} className='relative'>
              <span className='absolute -left-[37px] top-1 flex size-6 items-center justify-center rounded-full border border-border bg-card'>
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
                <p className='text-sm text-muted-foreground'>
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
            <th className='min-w-[90px] rounded-lg bg-muted px-3 py-2 text-left font-medium text-muted-foreground'>
              Shift
            </th>
            {days.map((day) => (
              <th
                key={day}
                className='rounded-lg bg-muted px-3 py-2 font-medium text-muted-foreground'
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, rowIndex) => (
            <tr key={shifts[rowIndex]}>
              <td className='rounded-lg bg-muted px-3 py-2 text-left font-medium text-muted-foreground'>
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

