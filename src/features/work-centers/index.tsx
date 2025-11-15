import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { cn } from '@/lib/utils'
import {
  departments,
  type WorkCenter,
  type WorkCenterStatus,
  type WorkCenterType,
  workCenterTypes,
  workCenters,
} from './ui/data'

type ViewMode = 'grid' | 'calendar' | 'analytics'
type StatusQuickFilter = 'all' | WorkCenterStatus
type UtilizationFilter = 'all' | 'lt50' | '50to80' | 'gt80'

const statusBadgeClasses: Record<WorkCenterStatus, string> = {
  ACTIVE:
    'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30 dark:bg-emerald-500/25 dark:text-emerald-100',
  INACTIVE:
    'bg-muted text-muted-foreground border border-muted-foreground/20 dark:bg-muted/40',
  MAINTENANCE:
    'bg-amber-500/15 text-amber-600 border border-amber-500/30 dark:bg-amber-500/25 dark:text-amber-100',
  DOWN:
    'bg-rose-500/15 text-rose-600 border border-rose-500/40 dark:bg-rose-500/25 dark:text-rose-100',
}

const viewModeLabel: Record<ViewMode, string> = {
  grid: 'Capacity Grid',
  calendar: 'Calendar View',
  analytics: 'Utilization Analytics',
}

const statusOptions: { value: StatusQuickFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'DOWN', label: 'Down' },
]

const utilizationOptions: { value: UtilizationFilter; label: string }[] = [
  { value: 'all', label: 'All utilization' },
  { value: 'lt50', label: '< 50%' },
  { value: '50to80', label: '50-80%' },
  { value: 'gt80', label: '> 80%' },
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(
    value
  )
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

function formatDate(value?: string) {
  if (!value) return '—'
  return dateFormatter.format(new Date(value))
}

function utilizationColor(utilization: number) {
  if (utilization >= 90) return 'text-rose-600'
  if (utilization >= 70) return 'text-amber-600'
  return 'text-emerald-600'
}

function utilizationBand(utilization: number): UtilizationFilter {
  if (utilization < 50) return 'lt50'
  if (utilization > 80) return 'gt80'
  return '50to80'
}

export function WorkCenterManagement() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusQuickFilter>('all')
  const [typeFilter, setTypeFilter] = useState<'all' | WorkCenterType>('all')
  const [departmentFilter, setDepartmentFilter] = useState<'all' | string>('all')
  const [utilizationFilter, setUtilizationFilter] = useState<UtilizationFilter>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [selectedWorkCenterId, setSelectedWorkCenterId] = useState<string>(
    workCenters[0]?.id ?? ''
  )
  const [detailTab, setDetailTab] =
    useState<'overview' | 'schedule' | 'performance' | 'equipment'>('overview')

  const filteredWorkCenters = useMemo(() => {
    return workCenters.filter((center) => {
      const matchesSearch =
        searchTerm.trim().length === 0 ||
        center.work_center_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        center.work_center_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        center.organizational_context.department_name
          .toLowerCase()
          .includes(searchTerm.toLowerCase())

      if (!matchesSearch) return false

      const matchesStatus =
        statusFilter === 'all' ? true : center.operational_state === statusFilter
      const matchesType =
        typeFilter === 'all' ? true : center.work_center_type === typeFilter
      const matchesDepartment =
        departmentFilter === 'all'
          ? true
          : center.organizational_context.department_name === departmentFilter
      const matchesUtilization =
        utilizationFilter === 'all'
          ? true
          : utilizationBand(center.utilization_snapshot.utilization_percent) === utilizationFilter

      return matchesStatus && matchesType && matchesDepartment && matchesUtilization
    })
  }, [departmentFilter, searchTerm, statusFilter, typeFilter, utilizationFilter])

  const selectedWorkCenter = useMemo(() => {
    const match = filteredWorkCenters.find((center) => center.id === selectedWorkCenterId)
    return match ?? filteredWorkCenters[0] ?? null
  }, [filteredWorkCenters, selectedWorkCenterId])

  const totalCapacity = filteredWorkCenters.reduce(
    (acc, center) => acc + center.utilization_snapshot.total_units_capacity,
    0
  )
  const totalScheduled = filteredWorkCenters.reduce(
    (acc, center) => acc + center.utilization_snapshot.scheduled_units_today,
    0
  )
  const averageUtilization =
    filteredWorkCenters.length === 0
      ? 0
      : Math.round(
          filteredWorkCenters.reduce(
            (acc, center) => acc + center.utilization_snapshot.utilization_percent,
            0
          ) / filteredWorkCenters.length
        )

  const heatmapLabels = ['8a', '9a', '10a', '11a', '1p', '2p', '3p']

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center gap-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main fixed>
        <div className='flex flex-col gap-6'>
          <div className='flex flex-col justify-between gap-4 xl:flex-row xl:items-center'>
            <div>
              <h1 className='text-2xl font-semibold tracking-tight'>
                Work Center Management
              </h1>
              <p className='text-muted-foreground max-w-2xl text-sm'>
                Configure production work centers, monitor capacity, and visualize
                utilization to plan operations with confidence.
              </p>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <Button variant='outline'>Import Work Centers</Button>
              <Button className='bg-primary'>Add Work Center</Button>
            </div>
          </div>

        <Card>
          <CardHeader className='pb-0'>
            <CardTitle>Filters</CardTitle>
            <CardDescription>
              Refine the capacity grid by status, type, utilization, and department.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4 pt-4'>
            <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-5'>
              <div className='space-y-2'>
                <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                  Search
                </span>
                <Input
                  placeholder='Search code, name, department...'
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
              <div className='space-y-2'>
                <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                  Work Center Type
                </span>
                <Select
                  value={typeFilter}
                  onValueChange={(value) =>
                    setTypeFilter(value as WorkCenterType | 'all')
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder='All types' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All types</SelectItem>
                    {workCenterTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type.replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                  Department
                </span>
                <Select
                  value={departmentFilter}
                  onValueChange={(value) =>
                    setDepartmentFilter(value === 'all' ? 'all' : value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder='All departments' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All departments</SelectItem>
                    {departments.map((department) => (
                      <SelectItem key={department} value={department}>
                        {department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                  Quick Status
                </span>
                <Select
                  value={statusFilter}
                  onValueChange={(value) =>
                    setStatusFilter(value as StatusQuickFilter)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder='All statuses' />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                  Utilization
                </span>
                <Select
                  value={utilizationFilter}
                  onValueChange={(value) =>
                    setUtilizationFilter(value as UtilizationFilter)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder='All utilization' />
                  </SelectTrigger>
                  <SelectContent>
                    {utilizationOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='flex flex-wrap items-center gap-3'>
              <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                  View mode
                </span>
              <div className='flex flex-wrap gap-2'>
                {(['grid', 'calendar', 'analytics'] as const).map((value) => (
                  <Button
                    key={value}
                    type='button'
                    size='sm'
                    variant={viewMode === value ? 'default' : 'outline'}
                    onClick={() => setViewMode(value)}
                    className='rounded-full'
                  >
                    {viewModeLabel[value]}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]'>
          {/* Main content */}
          <div className='flex flex-col gap-6'>
            <Card>
              <CardHeader className='lg:flex-row lg:items-center lg:justify-between'>
                  <div>
                    <CardTitle>Capacity Overview</CardTitle>
                    <CardDescription>
                      Summary of scheduled workload and availability across visible work
                      centers.
                    </CardDescription>
                  </div>
                  <div className='grid gap-2 text-sm sm:grid-cols-3 sm:gap-6'>
                    <div>
                      <p className='text-muted-foreground text-xs uppercase'>Capacity</p>
                      <p className='text-base font-semibold'>{totalCapacity} units/day</p>
                    </div>
                    <div>
                      <p className='text-muted-foreground text-xs uppercase'>Scheduled</p>
                      <p className='text-base font-semibold'>
                        {totalScheduled} units ({averageUtilization}% avg)
                      </p>
                    </div>
                    <div>
                      <p className='text-muted-foreground text-xs uppercase'>
                        Work Centers
                      </p>
                      <p className='text-base font-semibold'>
                        {filteredWorkCenters.length}
                      </p>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {viewMode === 'grid' && (
                <Card>
                  <CardHeader className='lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                      <CardTitle>Capacity Grid</CardTitle>
                      <CardDescription>
                        Daily capacity, schedule, and utilization for each work center.
                      </CardDescription>
                    </div>
                    <span className='text-muted-foreground text-sm'>
                      {filteredWorkCenters.length} center
                      {filteredWorkCenters.length === 1 ? '' : 's'}
                    </span>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    {filteredWorkCenters.length === 0 ? (
                      <div className='rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground'>
                        No work centers match the current filters.
                      </div>
                    ) : (
                      <div className='grid gap-4 xl:grid-cols-2'>
                        {filteredWorkCenters.map((center) => (
                          <button
                            key={center.id}
                            type='button'
                            onClick={() => {
                              setSelectedWorkCenterId(center.id)
                              setDetailTab('overview')
                            }}
                            className={cn(
                              'rounded-lg border bg-card p-4 text-left transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                              selectedWorkCenter?.id === center.id &&
                                'border-primary/60 shadow-sm'
                            )}
                          >
                            <div className='flex flex-wrap items-start justify-between gap-3'>
                              <div>
                                <p className='font-mono text-xs text-muted-foreground'>
                                  {center.work_center_code}
                                </p>
                                <h3 className='mt-1 text-lg font-semibold'>
                                  {center.work_center_name}
                                </h3>
                                <p className='text-muted-foreground text-xs'>
                                  {center.work_center_type.replace('_', ' ')} •{' '}
                                  {center.organizational_context.department_name}
                                </p>
                              </div>
                              <div className='flex flex-col items-end gap-2'>
                                <Badge className={statusBadgeClasses[center.operational_state]}>
                                  {center.operational_state}
                                </Badge>
                                <span
                                  className={cn(
                                    'text-sm font-semibold',
                                    utilizationColor(center.utilization_snapshot.utilization_percent)
                                  )}
                                >
                                  {center.utilization_snapshot.utilization_percent}% utilized
                                </span>
                              </div>
                            </div>

                            <Separator className='my-3' />

                            <div className='grid gap-3 text-xs text-muted-foreground lg:grid-cols-2'>
                              <div className='space-y-1'>
                                <p>
                                  Capacity/shift: {center.capacity_per_shift} units •{' '}
                                  {center.available_hours_per_day}h available
                                </p>
                                <p>
                                  Total: {center.utilization_snapshot.total_units_capacity} units •
                                  Scheduled: {center.utilization_snapshot.scheduled_units_today}
                                </p>
                                <p>
                                  Available:{' '}
                                  {center.utilization_snapshot.available_units} units today
                                </p>
                              </div>
                              <div className='space-y-1'>
                                <p>
                                  Labor rate: {formatCurrency(center.labor_rate_per_hour)} •
                                  Overhead: {formatCurrency(center.overhead_rate_per_hour)}
                                </p>
                                <p>Shifts/day: {center.scheduling_summary.shifts_per_day}</p>
                                <p>Location: {center.organizational_context.plant_name}</p>
                              </div>
                            </div>

                            <div className='mt-4 space-y-2'>
                              <p className='text-xs font-semibold uppercase text-muted-foreground'>
                                Today&apos;s Schedule
                              </p>
                              <div className='space-y-2'>
                                {center.schedule_today.map((slot) => (
                                  <div
                                    key={slot.id}
                                    className='rounded-md border border-dashed p-3'
                                  >
                                    <div className='flex flex-wrap items-center justify-between gap-2 text-xs'>
                                      <span className='font-mono text-muted-foreground'>
                                        {slot.start} - {slot.end}
                                      </span>
                                      <Badge
                                        variant='outline'
                                        className={cn(
                                          'uppercase',
                                          slot.status === 'AVAILABLE' &&
                                            'border-emerald-500/40 text-emerald-600'
                                        )}
                                      >
                                        {slot.status}
                                      </Badge>
                                    </div>
                                    <div className='mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                                      <span>{slot.jobCode}</span>
                                      <span>•</span>
                                      <span>{slot.product}</span>
                                      <span>•</span>
                                      <span>{slot.quantity} units</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {viewMode === 'calendar' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Calendar View</CardTitle>
                    <CardDescription>
                      High-level view of scheduled operations aligned by hour blocks.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='overflow-x-auto'>
                    <table className='min-w-full text-left text-xs'>
                      <thead className='text-muted-foreground uppercase tracking-wide'>
                        <tr>
                          <th className='py-2 pe-4 font-medium'>Work Center</th>
                          {heatmapLabels.map((label) => (
                            <th key={label} className='px-2 py-2 font-medium text-center'>
                              {label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredWorkCenters.map((center) => (
                          <tr
                            key={center.id}
                            className={cn(
                              'border-b transition hover:bg-muted/40',
                              selectedWorkCenter?.id === center.id && 'bg-muted/30'
                            )}
                            onClick={() => setSelectedWorkCenterId(center.id)}
                          >
                            <td className='pe-4 py-2 align-middle'>
                              <div className='flex flex-col'>
                                <span className='font-medium text-foreground'>
                                  {center.work_center_name}
                                </span>
                                <span className='text-muted-foreground text-[11px]'>
                                  {center.work_center_code} •{' '}
                                  {center.organizational_context.department_name}
                                </span>
                              </div>
                            </td>
                            {center.heatmap.map((busy, index) => (
                              <td key={heatmapLabels[index]} className='px-2 py-2'>
                                <div
                                  className={cn(
                                    'h-10 rounded-md border text-center text-[11px] font-medium leading-10 transition',
                                    busy
                                      ? 'border-primary/40 bg-primary/15 text-primary-foreground/80 dark:bg-primary/25'
                                      : 'border-dashed text-muted-foreground'
                                  )}
                                >
                                  {busy ? 'Busy' : 'Free'}
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              )}

              {viewMode === 'analytics' && (
                <Card>
                  <CardHeader className='lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                      <CardTitle>Utilization Analytics</CardTitle>
                      <CardDescription>
                        Track trends and identify idle or overloaded capacity across work
                        centers.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
                      {filteredWorkCenters.map((center) => (
                        <div
                          key={center.id}
                          className='rounded-lg border p-4 transition hover:border-primary/40 hover:shadow-sm'
                          onClick={() => setSelectedWorkCenterId(center.id)}
                        >
                          <div className='flex items-start justify-between'>
                            <div>
                              <p className='font-mono text-xs text-muted-foreground'>
                                {center.work_center_code}
                              </p>
                              <h3 className='font-semibold'>{center.work_center_name}</h3>
                            </div>
                            <Badge className={statusBadgeClasses[center.operational_state]}>
                              {center.operational_state}
                            </Badge>
                          </div>
                          <Separator className='my-3' />
                          <div className='text-sm'>
                            <p className='font-medium'>
                              {center.utilization_snapshot.utilization_percent}% utilized today
                            </p>
                            <p className='text-muted-foreground text-xs'>
                              Idle: {center.performance.idleHours}h • Downtime:{' '}
                              {center.performance.downtimeHours}h
                            </p>
                          </div>
                          <div className='mt-4 grid gap-2 text-xs text-muted-foreground'>
                            {(
                              [
                                center.performance.today,
                                center.performance.week,
                                center.performance.month,
                              ] as const
                            ).map((snapshot) => (
                              <div
                                key={snapshot.label}
                                className='flex items-center justify-between'
                              >
                                <span>{snapshot.label}</span>
                                <span
                                  className={cn(
                                    'font-semibold',
                                    utilizationColor(snapshot.utilization)
                                  )}
                                >
                                  {snapshot.utilization}%{' '}
                                  {snapshot.trend === 'up'
                                    ? '↑'
                                    : snapshot.trend === 'down'
                                      ? '↓'
                                      : '•'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Utilization Heatmap</CardTitle>
                  <CardDescription>
                    Quick glance at busy vs available hours across filtered work centers.
                  </CardDescription>
                </CardHeader>
                <CardContent className='overflow-x-auto'>
                  <table className='min-w-full text-xs'>
                    <thead className='text-muted-foreground uppercase tracking-wide'>
                      <tr>
                        <th className='py-2 pe-4 font-medium'>Work Center</th>
                        {heatmapLabels.map((label) => (
                          <th key={label} className='px-3 py-2 font-medium text-center'>
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredWorkCenters.map((center) => (
                        <tr key={center.id} className='border-b'>
                          <td className='pe-4 py-2 align-middle'>
                            <div className='flex flex-col'>
                              <span className='font-medium text-foreground'>
                                {center.work_center_name}
                              </span>
                              <span className='text-muted-foreground text-[11px]'>
                                {center.organizational_context.department_name}
                              </span>
                            </div>
                          </td>
                          {center.heatmap.map((busy, index) => (
                            <td key={heatmapLabels[index]} className='px-3 py-2'>
                              <div
                                className={cn(
                                  'h-6 rounded-full border text-center text-[10px] font-medium leading-6',
                                  busy
                                    ? 'border-primary/40 bg-primary/20 text-primary-foreground/80 dark:bg-primary/25'
                                    : 'border-dashed text-muted-foreground'
                                )}
                              >
                                {busy ? 'Busy' : 'Free'}
                              </div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>

            {/* Detail panel */}
            <Card className='hidden lg:flex lg:flex-col'>
              <CardHeader>
                <CardTitle>Detail Panel</CardTitle>
                <CardDescription>
                  Inspect capacity, schedule, and equipment for a selected work center.
                </CardDescription>
              </CardHeader>
              <CardContent className='h-[calc(100vh-320px)] overflow-hidden p-0'>
                <ScrollArea className='h-full'>
                  <div className='space-y-6 p-6'>
                    {selectedWorkCenter ? (
                      <>
                        <div className='space-y-2'>
                          <div className='flex items-start justify-between gap-3'>
                            <div>
                              <p className='font-mono text-xs text-muted-foreground'>
                                {selectedWorkCenter.work_center_code}
                              </p>
                              <h2 className='text-xl font-semibold'>
                                {selectedWorkCenter.work_center_name}
                              </h2>
                            </div>
                            <Badge className={statusBadgeClasses[selectedWorkCenter.operational_state]}>
                              {selectedWorkCenter.operational_state}
                            </Badge>
                          </div>
                          <div className='flex flex-wrap gap-2 text-xs text-muted-foreground'>
                            <span>{selectedWorkCenter.work_center_type.replace('_', ' ')}</span>
                            <span>•</span>
                            <span>{selectedWorkCenter.organizational_context.department_name}</span>
                            <span>•</span>
                            <span>{selectedWorkCenter.organizational_context.plant_name}</span>
                          </div>
                        </div>

                        <div className='grid gap-3 rounded-lg border border-dashed p-4 text-sm'>
                          <div className='flex items-center justify-between'>
                            <span>Utilization today</span>
                            <span
                              className={cn(
                                'font-semibold',
                                utilizationColor(
                                  selectedWorkCenter.utilization_snapshot.utilization_percent
                                )
                              )}
                            >
                              {selectedWorkCenter.utilization_snapshot.utilization_percent}%
                            </span>
                          </div>
                          <div className='flex items-center justify-between text-xs text-muted-foreground'>
                            <span>Capacity</span>
                            <span>
                              {selectedWorkCenter.capacity_per_shift} units/shift •{' '}
                              {selectedWorkCenter.utilization_snapshot.total_units_capacity} total
                            </span>
                          </div>
                          <div className='flex items-center justify-between text-xs text-muted-foreground'>
                            <span>Scheduled vs Available</span>
                            <span>
                              {selectedWorkCenter.utilization_snapshot.scheduled_units_today} scheduled •{' '}
                              {selectedWorkCenter.utilization_snapshot.available_units} available
                            </span>
                          </div>
                          <div className='flex items-center justify-between text-xs text-muted-foreground'>
                            <span>Rates</span>
                            <span>
                              Labor {formatCurrency(selectedWorkCenter.labor_rate_per_hour)} •
                              Overhead {formatCurrency(selectedWorkCenter.overhead_rate_per_hour)}
                            </span>
                          </div>
                        </div>

                        <Tabs
                          value={detailTab}
                          onValueChange={(value) =>
                            setDetailTab(value as typeof detailTab)
                          }
                        >
                          <TabsList className='grid w-full grid-cols-4'>
                            <TabsTrigger value='overview'>Overview</TabsTrigger>
                            <TabsTrigger value='schedule'>Schedule</TabsTrigger>
                            <TabsTrigger value='performance'>Performance</TabsTrigger>
                            <TabsTrigger value='equipment'>Equipment</TabsTrigger>
                          </TabsList>

                          <TabsContent value='overview' className='space-y-4 pt-4 text-sm'>
                            <div className='space-y-3'>
                              <OverviewRow
                                label='Description'
                                value={selectedWorkCenter.description}
                              />
                              <OverviewRow
                                label='Notes'
                                value={selectedWorkCenter.notes ?? 'No operator notes recorded'}
                              />
                              <OverviewRow
                                label='Availability'
                                value={`${selectedWorkCenter.available_hours_per_day} hours/day • ${selectedWorkCenter.scheduling_summary.shifts_per_day} shift(s)`}
                              />
                              <OverviewRow
                                label='Capacity profile'
                                value={`${selectedWorkCenter.capacity_per_shift} units/shift • ${selectedWorkCenter.utilization_snapshot.total_units_capacity} units total`}
                              />
                              <OverviewRow
                                label='Cost profile'
                                value={`${formatCurrency(selectedWorkCenter.labor_rate_per_hour)} labor • ${formatCurrency(selectedWorkCenter.overhead_rate_per_hour)} overhead`}
                              />
                              <OverviewRow
                                label='Maintenance'
                                value={
                                  selectedWorkCenter.scheduling_summary.next_maintenance_at
                                    ? `Next maintenance ${formatDate(selectedWorkCenter.scheduling_summary.next_maintenance_at)}`
                                    : 'No maintenance scheduled'
                                }
                              />
                              <OverviewRow
                                label='Audit trail'
                                value={`Created by ${selectedWorkCenter.created_by} • ${formatDate(selectedWorkCenter.created_at)} | Updated by ${selectedWorkCenter.updated_by} • ${formatDate(selectedWorkCenter.updated_at)}`}
                              />
                            </div>
                          </TabsContent>

                          <TabsContent value='schedule' className='space-y-3 pt-4 text-sm'>
                            {selectedWorkCenter.schedule_today.map((slot) => (
                              <div
                                key={slot.id}
                                className='rounded-md border border-dashed p-3'
                              >
                                <div className='flex items-center justify-between text-xs'>
                                  <span className='font-mono text-muted-foreground'>
                                    {slot.start} - {slot.end}
                                  </span>
                                  <Badge
                                    variant='outline'
                                    className={cn(
                                      slot.status === 'AVAILABLE'
                                        ? 'border-emerald-500/40 text-emerald-600'
                                        : ''
                                    )}
                                  >
                                    {slot.status}
                                  </Badge>
                                </div>
                                <div className='mt-2 space-y-1 text-xs text-muted-foreground'>
                                  <p>
                                    {slot.jobCode} • {slot.product}
                                  </p>
                                  <p>
                                    {slot.quantity} units • {slot.durationHours}h •{' '}
                                    {slot.utilizationPercent}% of capacity
                                  </p>
                                </div>
                              </div>
                            ))}
                          </TabsContent>

                          <TabsContent value='performance' className='space-y-3 pt-4 text-sm'>
                            {(
                              [
                                selectedWorkCenter.performance.today,
                                selectedWorkCenter.performance.week,
                                selectedWorkCenter.performance.month,
                              ] as const
                            ).map((snapshot) => (
                              <div
                                key={snapshot.label}
                                className='flex items-center justify-between rounded-md border border-dashed px-3 py-2'
                              >
                                <div className='space-y-1'>
                                  <p className='font-medium'>{snapshot.label}</p>
                                  <p className='text-muted-foreground text-xs'>
                                    Idle {selectedWorkCenter.performance.idleHours}h •
                                    Downtime {selectedWorkCenter.performance.downtimeHours}h
                                  </p>
                                </div>
                                <span
                                  className={cn(
                                    'text-lg font-semibold',
                                    utilizationColor(snapshot.utilization)
                                  )}
                                >
                                  {snapshot.utilization}%{' '}
                                  {snapshot.trend === 'up'
                                    ? '↑'
                                    : snapshot.trend === 'down'
                                      ? '↓'
                                      : '•'}
                                </span>
                              </div>
                            ))}
                          </TabsContent>

                          <TabsContent value='equipment' className='space-y-3 pt-4 text-sm'>
                            {selectedWorkCenter.equipment.map((equipment) => (
                              <div
                                key={equipment.id}
                                className='flex items-center justify-between rounded-md border border-dashed px-3 py-2'
                              >
                                <div>
                                  <p className='font-medium'>{equipment.name}</p>
                                  <p className='text-muted-foreground text-xs'>
                                    {equipment.nextMaintenance
                                      ? `Next maintenance: ${equipment.nextMaintenance}`
                                      : 'No upcoming maintenance'}
                                  </p>
                                </div>
                                <Badge variant='outline'>{equipment.status}</Badge>
                              </div>
                            ))}
                          </TabsContent>
                        </Tabs>
                      </>
                    ) : (
                      <div className='rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground'>
                        Select a work center from the grid to view details.
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Mobile detail */}
            <Card className='lg:hidden'>
              <CardHeader>
                <CardTitle>Selected Work Center</CardTitle>
                <CardDescription>
                  Tap a work center from the grid to view details here.
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-3 text-sm'>
                {selectedWorkCenter ? (
                  <>
                    <div>
                      <p className='font-mono text-xs text-muted-foreground'>
                        {selectedWorkCenter.work_center_code}
                      </p>
                      <h3 className='text-lg font-semibold'>{selectedWorkCenter.work_center_name}</h3>
                      <p className='text-muted-foreground text-xs'>
                        {selectedWorkCenter.organizational_context.department_name} •{' '}
                        {selectedWorkCenter.organizational_context.plant_name}
                      </p>
                    </div>
                    <div className='flex flex-wrap gap-2'>
                      <Badge className={statusBadgeClasses[selectedWorkCenter.operational_state]}>
                        {selectedWorkCenter.operational_state}
                      </Badge>
                      <Badge variant='outline'>
                        {selectedWorkCenter.utilization_snapshot.utilization_percent}% utilized
                      </Badge>
                    </div>
                    <p className='text-muted-foreground text-sm'>
                      {selectedWorkCenter.description}
                    </p>
                    <div className='grid gap-2 text-xs text-muted-foreground'>
                      <span>
                        Capacity: {selectedWorkCenter.capacity_per_shift} units/shift •{' '}
                        {selectedWorkCenter.utilization_snapshot.total_units_capacity} units
                      </span>
                      <span>
                        Rates: {formatCurrency(selectedWorkCenter.labor_rate_per_hour)} labor •{' '}
                        {formatCurrency(selectedWorkCenter.overhead_rate_per_hour)} overhead
                      </span>
                    </div>
                  </>
                ) : (
                  <p className='text-muted-foreground text-sm'>
                    No work center selected. Choose one from the list.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </Main>
    </>
  )
}

type OverviewRowProps = {
  label: string
  value: string
}

function OverviewRow({ label, value }: OverviewRowProps) {
  return (
    <div className='rounded-md border border-dashed px-3 py-2'>
      <p className='text-xs font-semibold uppercase text-muted-foreground'>{label}</p>
      <p className='text-sm text-foreground'>{value}</p>
    </div>
  )
}

