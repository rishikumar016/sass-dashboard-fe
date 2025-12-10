import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CalendarClock,
  GalleryHorizontalEnd,
  Grid3X3,
  ListTree,
  Sparkles,
} from 'lucide-react'

import { cn } from '@/lib/utils'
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
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import {
  artifacts,
  categories,
  physicalConditions,
  type Artifact,
  type Mold,
  type MoldLifecycleStatus,
} from './data'

type ManagementView = 'gallery' | 'list' | 'timeline'
type ArtifactActivityFilter = 'all' | 'active' | 'archived'
type ArtifactConditionFilter = 'all' | Artifact['physical_condition']
type MoldStatusFilter = 'all' | MoldLifecycleStatus | 'critical'
type HealthBand = 'healthy' | 'warning' | 'critical'
type HealthFilter = 'all' | HealthBand

const artifactActivityBadges: Record<'active' | 'archived', string> = {
  active:
    'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-50',
  archived:
    'bg-muted text-muted-foreground border border-muted-foreground/30 dark:bg-muted/40',
}

const artifactConditionBadges: Record<Artifact['physical_condition'], string> =
  {
    EXCELLENT:
      'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-50',
    GOOD: 'bg-blue-500/10 text-blue-600 border border-blue-500/30 dark:bg-blue-500/20 dark:text-blue-50',
    FAIR: 'bg-amber-500/10 text-amber-600 border border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-50',
    CRITICAL:
      'bg-rose-500/10 text-rose-600 border border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-50',
  }

const moldStatusBadges: Record<MoldLifecycleStatus, string> = {
  NEW: 'bg-blue-500/10 text-blue-600 border border-blue-500/30 dark:bg-blue-500/20 dark:text-blue-50',
  IN_USE:
    'bg-indigo-500/10 text-indigo-600 border border-indigo-500/30 dark:bg-indigo-500/20 dark:text-indigo-50',
  RESERVED:
    'bg-sky-500/10 text-sky-600 border border-sky-500/30 dark:bg-sky-500/20 dark:text-sky-50',
  MAINTENANCE:
    'bg-amber-500/10 text-amber-600 border border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-50',
  RETIRED:
    'bg-muted text-muted-foreground border border-muted-foreground/30 dark:bg-muted/40',
  ARCHIVED:
    'bg-muted text-muted-foreground border border-muted-foreground/30 dark:bg-muted/40',
}

const lifecycleHealthTokens: Record<
  HealthBand,
  { label: string; bar: string }
> = {
  healthy: {
    label: 'Healthy',
    bar: 'bg-emerald-500',
  },
  warning: {
    label: 'At Risk',
    bar: 'bg-amber-500',
  },
  critical: {
    label: 'Critical',
    bar: 'bg-rose-500',
  },
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

function formatDate(value?: string) {
  if (!value) return '—'
  return dateFormatter.format(new Date(value))
}

function getArtifactActivity(artifact: Artifact): 'active' | 'archived' {
  return artifact.is_active ? 'active' : 'archived'
}

function getHealthBand(mold: Mold): HealthBand {
  if (mold.health_score >= 70) return 'healthy'
  if (mold.health_score >= 35) return 'warning'
  return 'critical'
}

function getLifecycleUsedPercent(mold: Mold) {
  if (mold.max_lifecycle_uses === 0) return 0
  return Math.min(
    100,
    Math.round(
      ((mold.max_lifecycle_uses - mold.remaining_uses) /
        mold.max_lifecycle_uses) *
        100
    )
  )
}

function getLifecycleRemainingPercent(mold: Mold) {
  if (mold.max_lifecycle_uses === 0) return 0
  return Math.max(
    0,
    Math.round((mold.remaining_uses / mold.max_lifecycle_uses) * 100)
  )
}

function getLifecycleLabel(mold: Mold) {
  return `${mold.remaining_uses} of ${mold.max_lifecycle_uses} uses remaining`
}

export function ArtifactMoldManagement() {
  const [view, setView] = useState<ManagementView>('gallery')
  const [activityFilter, setActivityFilter] =
    useState<ArtifactActivityFilter>('all')
  const [conditionFilter, setConditionFilter] =
    useState<ArtifactConditionFilter>('all')
  const [moldStatus, setMoldStatus] = useState<MoldStatusFilter>('all')
  const [healthFilter, setHealthFilter] = useState<HealthFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<'all' | string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedArtifactId, setSelectedArtifactId] = useState<string>(
    artifacts[0]?.id ?? ''
  )
  const [selectedMoldId, setSelectedMoldId] = useState<string | null>(
    artifacts[0]?.molds[0]?.id ?? null
  )
  const [artifactTab, setArtifactTab] = useState<
    'specification' | 'molds' | 'history'
  >('specification')
  const [moldTab, setMoldTab] = useState<
    'details' | 'usage' | 'allocation' | 'maintenance'
  >('details')

  const filteredArtifacts = useMemo(() => {
    return artifacts
      .map((artifact) => {
        const matchesSearch =
          searchTerm.trim().length === 0 ||
          artifact.artifact_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          artifact.artifact_code
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          artifact.molds.some((mold) =>
            mold.mold_number.toLowerCase().includes(searchTerm.toLowerCase())
          )

        if (!matchesSearch) return null

        const matchesStatus =
          activityFilter === 'all'
            ? true
            : getArtifactActivity(artifact) === activityFilter
        const matchesCategory =
          categoryFilter === 'all' ? true : artifact.category === categoryFilter
        const matchesCondition =
          conditionFilter === 'all'
            ? true
            : artifact.physical_condition === conditionFilter

        if (!matchesStatus || !matchesCategory || !matchesCondition) return null

        const filteredMolds = artifact.molds.filter((mold) => {
          const statusMatch =
            moldStatus === 'all'
              ? true
              : moldStatus === 'critical'
                ? getHealthBand(mold) === 'critical'
                : mold.status === moldStatus
          const healthMatch =
            healthFilter === 'all' ? true : getHealthBand(mold) === healthFilter

          return statusMatch && healthMatch
        })

        return {
          ...artifact,
          molds: filteredMolds.length === 0 ? artifact.molds : filteredMolds,
        }
      })
      .filter((artifact): artifact is Artifact => artifact !== null)
  }, [
    activityFilter,
    categoryFilter,
    conditionFilter,
    healthFilter,
    moldStatus,
    searchTerm,
  ])

  const selectedArtifact = useMemo(() => {
    const match = filteredArtifacts.find(
      (artifact) => artifact.id === selectedArtifactId
    )
    return match ?? filteredArtifacts[0] ?? null
  }, [filteredArtifacts, selectedArtifactId])

  const selectedMold = useMemo(() => {
    if (!selectedArtifact) return null
    if (!selectedMoldId) return selectedArtifact.molds[0] ?? null
    return (
      selectedArtifact.molds.find((mold) => mold.id === selectedMoldId) ??
      selectedArtifact.molds[0] ??
      null
    )
  }, [selectedArtifact, selectedMoldId])

  const timelineEntries = useMemo(() => {
    if (view === 'timeline') {
      return filteredArtifacts.flatMap((artifact) =>
        artifact.molds.map((mold) => ({
          artifact,
          mold,
        }))
      )
    }

    if (!selectedArtifact) return []

    return selectedArtifact.molds.map((mold) => ({
      artifact: selectedArtifact,
      mold,
    }))
  }, [filteredArtifacts, selectedArtifact, view])

  const alertBuckets = useMemo(() => {
    const buckets = {
      critical: [] as { artifact: Artifact; mold: Mold }[],
      warning: [] as { artifact: Artifact; mold: Mold }[],
      healthy: [] as { artifact: Artifact; mold: Mold }[],
    }

    filteredArtifacts.forEach((artifact) => {
      artifact.molds.forEach((mold) => {
        const band = getHealthBand(mold)
        buckets[band].push({ artifact, mold })
      })
    })

    return buckets
  }, [filteredArtifacts])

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
          <div className='flex flex-col justify-between gap-4 lg:flex-row lg:items-center'>
            <div>
              <h1 className='text-2xl font-semibold tracking-tight'>
                Artifact &amp; Mold Management
              </h1>
              <p className='text-muted-foreground max-w-2xl text-sm'>
                Manage artifact masters, production molds, and lifecycle
                planning. Track capacity, plan replacements, and coordinate
                allocations in one unified view.
              </p>
            </div>
            <div className='flex items-center gap-2'>
              <Button variant='outline'>Import Artifacts</Button>
              <Button className='bg-primary'>
                <Sparkles className='me-2 size-4' />
                Create Artifact
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader className='gap-4 space-y-4 lg:flex lg:flex-row lg:items-end lg:space-y-0'>
              <div className='grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-5'>
                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                    Search
                  </span>
                  <Input
                    placeholder='Search artifact or mold...'
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                    Artifact Activity
                  </span>
                  <Select
                    value={activityFilter}
                    onValueChange={(value) =>
                      setActivityFilter(value as ArtifactActivityFilter)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='All activity states' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All records</SelectItem>
                      <SelectItem value='active'>Active</SelectItem>
                      <SelectItem value='archived'>Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                    Physical Condition
                  </span>
                  <Select
                    value={conditionFilter}
                    onValueChange={(value) =>
                      setConditionFilter(value as ArtifactConditionFilter)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='All conditions' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All conditions</SelectItem>
                      {physicalConditions.map((condition) => (
                        <SelectItem key={condition} value={condition}>
                          {condition}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                    Mold Status
                  </span>
                  <Select
                    value={moldStatus}
                    onValueChange={(value) =>
                      setMoldStatus(value as MoldStatusFilter)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='All molds' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All molds</SelectItem>
                      <SelectItem value='ACTIVE'>Active</SelectItem>
                      <SelectItem value='RESERVED'>Reserved</SelectItem>
                      <SelectItem value='IN_USE'>In use</SelectItem>
                      <SelectItem value='WORN_OUT'>Worn out</SelectItem>
                      <SelectItem value='RETIRED'>Retired</SelectItem>
                      <SelectItem value='critical'>
                        Critical capacity
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                    Category
                  </span>
                  <Select
                    value={categoryFilter}
                    onValueChange={(value) =>
                      setCategoryFilter(value as 'all' | string)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='All categories' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex flex-col gap-2 md:col-span-2 xl:col-span-5'>
                  <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                    Lifecycle Health
                  </span>
                  <div className='flex flex-wrap gap-2'>
                    {(['all', 'healthy', 'warning', 'critical'] as const).map(
                      (value) => (
                        <Button
                          key={value}
                          type='button'
                          variant={
                            healthFilter === value ? 'default' : 'outline'
                          }
                          className={cn(
                            'h-8 rounded-full border-dashed px-3 text-xs',
                            value === 'healthy' &&
                              'border-emerald-500/40 text-emerald-600',
                            value === 'warning' &&
                              'border-amber-500/40 text-amber-600',
                            value === 'critical' &&
                              'border-rose-500/40 text-rose-600',
                            healthFilter === value &&
                              value !== 'all' &&
                              'text-white dark:text-white'
                          )}
                          onClick={() => setHealthFilter(value)}
                        >
                          {value === 'all'
                            ? 'All lifecycle bands'
                            : lifecycleHealthTokens[value].label}
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div className='flex flex-col gap-2'>
                <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                  View
                </span>
                <div className='grid grid-cols-3 gap-2'>
                  <Button
                    type='button'
                    size='sm'
                    variant={view === 'gallery' ? 'default' : 'outline'}
                    onClick={() => setView('gallery')}
                  >
                    <Grid3X3 className='me-2 size-4' />
                    Gallery
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant={view === 'list' ? 'default' : 'outline'}
                    onClick={() => setView('list')}
                  >
                    <ListTree className='me-2 size-4' />
                    List
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant={view === 'timeline' ? 'default' : 'outline'}
                    onClick={() => setView('timeline')}
                  >
                    <GalleryHorizontalEnd className='me-2 size-4' />
                    Timeline
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_440px]'>
            <div className='flex flex-col gap-6'>
              {view === 'gallery' && (
                <Card>
                  <CardHeader className='lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                      <CardTitle>Artifact Gallery</CardTitle>
                      <CardDescription>
                        Visual overview of artifact masters with mold counts and
                        status.
                      </CardDescription>
                    </div>
                    <span className='text-muted-foreground text-sm'>
                      {filteredArtifacts.length} artifact
                      {filteredArtifacts.length === 1 ? '' : 's'}
                    </span>
                  </CardHeader>
                  <CardContent>
                    <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                      {filteredArtifacts.map((artifact) => {
                        const moldCount = artifact.molds.length
                        const activeMolds = artifact.molds.filter(
                          (mold) => mold.is_active
                        ).length
                        const activityState = getArtifactActivity(artifact)

                        return (
                          <button
                            key={artifact.id}
                            type='button'
                            onClick={() => {
                              setSelectedArtifactId(artifact.id)
                              setSelectedMoldId(artifact.molds[0]?.id ?? null)
                              setArtifactTab('specification')
                              setMoldTab('details')
                            }}
                            className={cn(
                              'bg-card focus-visible:ring-primary rounded-lg border p-4 text-left transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:outline-none',
                              artifact.id === selectedArtifact?.id &&
                                'border-primary/60 shadow-sm'
                            )}
                          >
                            <div className='flex items-start justify-between gap-3'>
                              <div>
                                <p className='text-muted-foreground font-mono text-xs'>
                                  {artifact.artifact_code}
                                </p>
                                <h3 className='mt-1 text-base font-semibold'>
                                  {artifact.artifact_name}
                                </h3>
                              </div>
                              <div className='flex flex-wrap items-center gap-2'>
                                <Badge
                                  className={
                                    artifactActivityBadges[activityState]
                                  }
                                >
                                  {activityState === 'active'
                                    ? 'Active'
                                    : 'Archived'}
                                </Badge>
                                <Badge
                                  variant='outline'
                                  className={
                                    artifactConditionBadges[
                                      artifact.physical_condition
                                    ]
                                  }
                                >
                                  {artifact.physical_condition}
                                </Badge>
                              </div>
                            </div>
                            <div className='text-muted-foreground mt-3 flex flex-wrap gap-2 text-xs'>
                              <span>{artifact.category}</span>
                              <span>•</span>
                              <span>{artifact.storage_location}</span>
                            </div>
                            <Separator className='my-3' />
                            <dl className='grid gap-2 text-xs'>
                              <div className='flex items-center justify-between'>
                                <dt className='text-muted-foreground'>
                                  Condition notes
                                </dt>
                                <dd className='line-clamp-1 font-medium'>
                                  {artifact.condition_notes ?? '—'}
                                </dd>
                              </div>
                              <div className='flex items-center justify-between'>
                                <dt className='text-muted-foreground'>
                                  Lifecycle spec
                                </dt>
                                <dd className='font-medium'>
                                  {
                                    artifact.mold_specifications
                                      .estimated_lifecycle_uses
                                  }{' '}
                                  uses avg
                                </dd>
                              </div>
                              <div className='mt-1 flex items-center justify-between'>
                                <dt className='text-muted-foreground'>Molds</dt>
                                <dd className='font-medium'>
                                  {activeMolds}/{moldCount} active
                                </dd>
                              </div>
                              <div className='flex items-center justify-between'>
                                <dt className='text-muted-foreground'>
                                  Replicas
                                </dt>
                                <dd className='font-medium'>
                                  {artifact.total_replicas_produced.toLocaleString()}
                                </dd>
                              </div>
                            </dl>
                          </button>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {view === 'list' && (
                <Card>
                  <CardHeader className='lg:flex-row lg:items-center lg:justify-between'>
                    <div>
                      <CardTitle>Artifact Register</CardTitle>
                      <CardDescription>
                        Spreadsheet view across artifacts, molds, and lifecycle
                        health.
                      </CardDescription>
                    </div>
                    <span className='text-muted-foreground text-sm'>
                      {filteredArtifacts.length} artifact
                      {filteredArtifacts.length === 1 ? '' : 's'}
                    </span>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Artifact</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Activity</TableHead>
                          <TableHead>Storage</TableHead>
                          <TableHead>Molds</TableHead>
                          <TableHead>Latest Mold Health</TableHead>
                          <TableHead>Last Updated</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredArtifacts.map((artifact) => {
                          const newestMold = [...artifact.molds].sort(
                            (a, b) => {
                              const aDate = new Date(
                                a.last_used_at ?? a.updated_at
                              ).getTime()
                              const bDate = new Date(
                                b.last_used_at ?? b.updated_at
                              ).getTime()
                              return bDate - aDate
                            }
                          )[0]
                          const activityState = getArtifactActivity(artifact)

                          return (
                            <TableRow
                              key={artifact.id}
                              data-selected={
                                artifact.id === selectedArtifact?.id
                              }
                              onClick={() => {
                                setSelectedArtifactId(artifact.id)
                                setSelectedMoldId(artifact.molds[0]?.id ?? null)
                                setArtifactTab('specification')
                                setMoldTab('details')
                              }}
                              className='cursor-pointer'
                            >
                              <TableCell>
                                <div>
                                  <p className='font-medium'>
                                    {artifact.artifact_name}
                                  </p>
                                  <p className='text-muted-foreground font-mono text-xs'>
                                    {artifact.artifact_code}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell>{artifact.category}</TableCell>
                              <TableCell>
                                <div className='flex flex-col gap-1'>
                                  <Badge
                                    className={
                                      artifactActivityBadges[activityState]
                                    }
                                  >
                                    {activityState === 'active'
                                      ? 'Active'
                                      : 'Archived'}
                                  </Badge>
                                  <Badge
                                    variant='outline'
                                    className={
                                      artifactConditionBadges[
                                        artifact.physical_condition
                                      ]
                                    }
                                  >
                                    {artifact.physical_condition}
                                  </Badge>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className='flex flex-col text-xs'>
                                  <span className='font-medium'>
                                    {artifact.storage_location}
                                  </span>
                                  <span className='text-muted-foreground'>
                                    Created {formatDate(artifact.created_at)}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className='flex flex-col text-xs'>
                                  <span>
                                    {
                                      artifact.molds.filter(
                                        (mold) => mold.is_active
                                      ).length
                                    }{' '}
                                    active
                                  </span>
                                  <span className='text-muted-foreground'>
                                    {artifact.molds.length} total
                                  </span>
                                  <span className='text-muted-foreground'>
                                    {artifact.total_replicas_produced.toLocaleString()}{' '}
                                    replicas
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                {newestMold ? (
                                  <div className='flex flex-col gap-1'>
                                    <div className='flex items-center gap-2'>
                                      <Badge
                                        className={
                                          moldStatusBadges[newestMold.status]
                                        }
                                      >
                                        {newestMold.status}
                                      </Badge>
                                    </div>
                                    <div className='text-muted-foreground flex items-center gap-2 text-xs'>
                                      <span>
                                        {getLifecycleLabel(newestMold)}
                                      </span>
                                      <span>
                                        Health {newestMold.health_score}%
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  <span className='text-muted-foreground text-sm'>
                                    —
                                  </span>
                                )}
                              </TableCell>
                              <TableCell>
                                {formatDate(artifact.updated_at)}
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className='lg:flex-row lg:items-center lg:justify-between'>
                  <div>
                    <CardTitle>Mold Lifecycle Timeline</CardTitle>
                    <CardDescription>
                      Monitor remaining uses, maintenance schedules, and
                      retirement targets for selected molds.
                    </CardDescription>
                  </div>
                  <span className='text-muted-foreground text-sm'>
                    {timelineEntries.length} mold
                    {timelineEntries.length === 1 ? '' : 's'}
                  </span>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {timelineEntries.map(({ artifact, mold }) => {
                    const band = getHealthBand(mold)
                    const remainingPercent = getLifecycleRemainingPercent(mold)
                    const usedPercent = getLifecycleUsedPercent(mold)
                    const isSelected = selectedMold?.id === mold.id

                    return (
                      <button
                        key={mold.id}
                        type='button'
                        onClick={() => {
                          setSelectedArtifactId(artifact.id)
                          setSelectedMoldId(mold.id)
                          setArtifactTab('molds')
                          setMoldTab('details')
                        }}
                        className={cn(
                          'bg-card focus-visible:ring-primary w-full rounded-md border p-4 text-left transition hover:shadow-sm focus-visible:ring-2 focus-visible:outline-none',
                          isSelected && 'border-primary/60 shadow-sm'
                        )}
                      >
                        <div className='flex flex-wrap items-start justify-between gap-3'>
                          <div>
                            <p className='text-muted-foreground font-mono text-xs'>
                              {mold.mold_number}
                            </p>
                            <h3 className='font-semibold'>
                              {artifact.artifact_name}
                            </h3>
                            <p className='text-muted-foreground mt-1 text-xs'>
                              {artifact.category} • {mold.mold_material}
                            </p>
                          </div>
                          <div className='flex flex-wrap items-center gap-2'>
                            <Badge className={moldStatusBadges[mold.status]}>
                              {mold.status}
                            </Badge>
                            <Badge
                              variant='outline'
                              className={cn(
                                'border border-dashed',
                                band === 'healthy' &&
                                  'border-emerald-500/40 text-emerald-600',
                                band === 'warning' &&
                                  'border-amber-500/40 text-amber-600',
                                band === 'critical' &&
                                  'border-rose-500/40 text-rose-600'
                              )}
                            >
                              {lifecycleHealthTokens[band].label} •{' '}
                              {mold.health_score}%
                            </Badge>
                          </div>
                        </div>

                        <div className='mt-4 flex flex-col gap-2'>
                          <div className='bg-muted relative h-2 w-full overflow-hidden rounded-full'>
                            <div
                              className={cn(
                                'h-full transition-all',
                                lifecycleHealthTokens[band].bar
                              )}
                              style={{ width: `${usedPercent}%` }}
                            />
                          </div>
                          <div className='text-muted-foreground flex flex-wrap items-center justify-between text-xs'>
                            <span>
                              {usedPercent}% used • {remainingPercent}%
                              remaining
                            </span>
                            <span>
                              {getLifecycleLabel(mold)} • Next maintenance{' '}
                              {formatDate(mold.next_maintenance_due_date)}
                            </span>
                          </div>
                        </div>

                        <div className='text-muted-foreground mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4'>
                          <div className='flex items-center gap-2'>
                            <CalendarClock className='size-3.5' />
                            <span>Created {formatDate(mold.created_at)}</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <CalendarClock className='size-3.5' />
                            <span>
                              Last used {formatDate(mold.last_used_at)}
                            </span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <CalendarClock className='size-3.5' />
                            <span>Remaining uses {mold.remaining_uses}</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <AlertTriangle className='size-3.5 text-amber-500' />
                            <span>{mold.maintenance_notes}</span>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className='lg:flex-row lg:items-center lg:justify-between'>
                  <div>
                    <CardTitle>Lifecycle Health Watchlist</CardTitle>
                    <CardDescription>
                      Track molds by health score to plan maintenance and
                      replacements.
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
                  <AlertColumn
                    title='Critical (&lt;35 health)'
                    subtitle='Immediate replacement planning recommended.'
                    iconClassName='text-rose-500'
                    items={alertBuckets.critical}
                    empty='No critical health molds.'
                  />
                  <AlertColumn
                    title='At Risk (35-70 health)'
                    subtitle='Monitor usage and plan staggered maintenance.'
                    iconClassName='text-amber-500'
                    items={alertBuckets.warning}
                    empty='No molds in warning zone.'
                  />
                  <AlertColumn
                    title='Healthy (&gt;=70 health)'
                    subtitle='Ready for allocation and production.'
                    iconClassName='text-emerald-500'
                    items={alertBuckets.healthy}
                    empty='No molds currently in healthy band.'
                  />
                </CardContent>
              </Card>
            </div>

            <Card className='hidden flex-col lg:flex'>
              <CardHeader>
                <CardTitle>Detail Panel</CardTitle>
                <CardDescription>
                  Inspect artifact specifications, mold lifecycle usage, and
                  maintenance notes.
                </CardDescription>
              </CardHeader>
              <CardContent className='h-[calc(100vh-320px)] overflow-hidden p-0'>
                <ScrollArea className='h-full'>
                  <div className='space-y-6 p-6'>
                    {selectedArtifact ? (
                      <>
                        <div className='space-y-2'>
                          <div className='flex items-start justify-between gap-3'>
                            <div>
                              <p className='text-muted-foreground font-mono text-xs'>
                                {selectedArtifact.artifact_code}
                              </p>
                              <h2 className='text-xl font-semibold'>
                                {selectedArtifact.artifact_name}
                              </h2>
                            </div>
                            <div className='flex flex-wrap items-center gap-2'>
                              <Badge
                                className={
                                  artifactActivityBadges[
                                    getArtifactActivity(selectedArtifact)
                                  ]
                                }
                              >
                                {getArtifactActivity(selectedArtifact) ===
                                'active'
                                  ? 'Active'
                                  : 'Archived'}
                              </Badge>
                              <Badge
                                variant='outline'
                                className={
                                  artifactConditionBadges[
                                    selectedArtifact.physical_condition
                                  ]
                                }
                              >
                                {selectedArtifact.physical_condition}
                              </Badge>
                            </div>
                          </div>
                          <div className='text-muted-foreground flex flex-wrap gap-2 text-xs'>
                            <span>{selectedArtifact.category}</span>
                            <span>•</span>
                            <span>{selectedArtifact.storage_location}</span>
                            <span>•</span>
                            <span>
                              {selectedArtifact.total_molds_created} molds •{' '}
                              {selectedArtifact.total_replicas_produced.toLocaleString()}{' '}
                              replicas
                            </span>
                          </div>
                        </div>

                        <Tabs
                          value={artifactTab}
                          onValueChange={(value) =>
                            setArtifactTab(value as typeof artifactTab)
                          }
                        >
                          <TabsList className='grid w-full grid-cols-3'>
                            <TabsTrigger value='specification'>
                              Specification
                            </TabsTrigger>
                            <TabsTrigger value='molds'>Molds</TabsTrigger>
                            <TabsTrigger value='history'>History</TabsTrigger>
                          </TabsList>
                          <TabsContent
                            value='specification'
                            className='space-y-4 pt-4'
                          >
                            <dl className='grid gap-3 text-sm'>
                              <DetailRow
                                label='Created / Updated'
                                value={`${selectedArtifact.created_by} • ${formatDate(selectedArtifact.created_at)} | ${selectedArtifact.updated_by} • ${formatDate(selectedArtifact.updated_at)}`}
                              />
                              <DetailRow
                                label='Storage'
                                value={selectedArtifact.storage_location}
                              />
                              <DetailRow
                                label='Condition notes'
                                value={
                                  selectedArtifact.condition_notes ??
                                  'No notes recorded'
                                }
                              />
                              <DetailRow
                                label='Lifecycle spec'
                                value={`${selectedArtifact.mold_specifications.estimated_lifecycle_uses} uses • ${selectedArtifact.mold_specifications.curing_time_hours}h cure • Min wall ${selectedArtifact.mold_specifications.minimum_wall_thickness}mm`}
                              />
                              <DetailRow
                                label='Compatible materials'
                                value={selectedArtifact.mold_specifications.compatible_casting_materials.join(
                                  ', '
                                )}
                              />
                              <DetailRow
                                label='Description'
                                value={selectedArtifact.description}
                              />
                            </dl>
                          </TabsContent>
                          <TabsContent value='molds' className='space-y-3 pt-4'>
                            <div className='space-y-3'>
                              {selectedArtifact.molds.map((mold) => {
                                const band = getHealthBand(mold)
                                const isActive = mold.id === selectedMoldId

                                return (
                                  <div
                                    key={mold.id}
                                    className={cn(
                                      'hover:border-primary/50 rounded-md border p-4 transition hover:shadow-sm',
                                      isActive && 'border-primary/60 shadow-sm'
                                    )}
                                  >
                                    <div className='flex items-start justify-between gap-3'>
                                      <div>
                                        <p className='text-muted-foreground font-mono text-xs'>
                                          {mold.mold_number}
                                        </p>
                                        <h3 className='font-semibold'>
                                          {mold.artifact_master}
                                        </h3>
                                      </div>
                                      <div className='flex flex-wrap items-center gap-2'>
                                        <Badge
                                          className={
                                            moldStatusBadges[mold.status]
                                          }
                                        >
                                          {mold.status}
                                        </Badge>
                                        <Badge
                                          variant='outline'
                                          className={cn(
                                            'border border-dashed',
                                            band === 'healthy' &&
                                              'border-emerald-500/40 text-emerald-600',
                                            band === 'warning' &&
                                              'border-amber-500/40 text-amber-600',
                                            band === 'critical' &&
                                              'border-rose-500/40 text-rose-600'
                                          )}
                                        >
                                          Health {mold.health_score}%
                                        </Badge>
                                      </div>
                                    </div>
                                    <div className='text-muted-foreground mt-3 flex flex-wrap items-center gap-2 text-xs'>
                                      <span>{mold.mold_material}</span>
                                      <span>•</span>
                                      <span>
                                        {mold.compatibility_cast_materials}
                                      </span>
                                      <span>•</span>
                                      <span>
                                        {lifecycleHealthTokens[band].label}
                                      </span>
                                      <span>•</span>
                                      <span>{getLifecycleLabel(mold)}</span>
                                    </div>
                                    <div className='mt-4 flex flex-wrap gap-2'>
                                      <Button
                                        type='button'
                                        size='sm'
                                        variant={
                                          isActive ? 'default' : 'outline'
                                        }
                                        onClick={() => {
                                          setSelectedMoldId(mold.id)
                                          setArtifactTab('molds')
                                          setMoldTab('details')
                                        }}
                                      >
                                        View details
                                      </Button>
                                      <Button
                                        type='button'
                                        size='sm'
                                        variant='outline'
                                      >
                                        Allocate mold
                                      </Button>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </TabsContent>
                          <TabsContent
                            value='history'
                            className='space-y-3 pt-4'
                          >
                            <ul className='space-y-3 text-sm'>
                              {selectedArtifact.history.map((entry) => (
                                <li
                                  key={`${entry.date}-${entry.event}`}
                                  className='rounded-md border border-dashed p-3'
                                >
                                  <div className='flex items-center justify-between gap-3'>
                                    <span className='font-medium'>
                                      {entry.event}
                                    </span>
                                    <span className='text-muted-foreground text-xs'>
                                      {formatDate(entry.date)}
                                    </span>
                                  </div>
                                  <p className='text-muted-foreground text-xs'>
                                    {entry.actor}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          </TabsContent>
                        </Tabs>

                        <div className='space-y-3'>
                          <div className='flex items-center justify-between'>
                            <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                              Digital assets
                            </h3>
                            <span className='text-muted-foreground text-xs'>
                              Secure document &amp; model references
                            </span>
                          </div>
                          <div className='grid gap-2 sm:grid-cols-2'>
                            {[
                              {
                                label: 'Specification document',
                                path: selectedArtifact.digital_assets
                                  .documents_path,
                              },
                              {
                                label: '3D model',
                                path: selectedArtifact.digital_assets
                                  .model_file_path,
                              },
                              {
                                label: 'Print-ready file',
                                path: selectedArtifact.digital_assets
                                  .print_file_path,
                              },
                              {
                                label: 'Scan assets',
                                path: selectedArtifact.digital_assets
                                  .scan_file_path,
                              },
                              {
                                label: 'Photo library',
                                path: selectedArtifact.digital_assets
                                  .photos_path,
                              },
                            ].map((asset) => (
                              <Button
                                key={asset.label}
                                variant='outline'
                                size='sm'
                                className='justify-between font-normal'
                                asChild
                              >
                                <a
                                  href={asset.path}
                                  target='_blank'
                                  rel='noreferrer'
                                >
                                  <span>{asset.label}</span>
                                  <span className='text-muted-foreground text-xs'>
                                    Open
                                  </span>
                                </a>
                              </Button>
                            ))}
                          </div>
                        </div>

                        {selectedMold && (
                          <div className='space-y-4'>
                            <Separator />
                            <div className='flex items-center justify-between'>
                              <div>
                                <h3 className='text-lg font-semibold'>
                                  Selected Mold
                                </h3>
                                <p className='text-muted-foreground text-sm'>
                                  Detailed lifecycle, usage history, and
                                  maintenance log.
                                </p>
                              </div>
                              <Button
                                type='button'
                                variant='outline'
                                size='sm'
                                onClick={() => {
                                  setSelectedMoldId(null)
                                  setArtifactTab('specification')
                                  setMoldTab('details')
                                }}
                              >
                                Back to artifact
                              </Button>
                            </div>

                            <div className='rounded-lg border p-4'>
                              <div className='flex flex-wrap items-start justify-between gap-3'>
                                <div>
                                  <p className='text-muted-foreground font-mono text-xs'>
                                    {selectedMold.mold_number}
                                  </p>
                                  <h3 className='text-lg font-semibold'>
                                    {selectedMold.artifact_master}
                                  </h3>
                                </div>
                                <div className='flex flex-wrap items-center gap-2'>
                                  <Badge
                                    className={
                                      moldStatusBadges[selectedMold.status]
                                    }
                                  >
                                    {selectedMold.status}
                                  </Badge>
                                  <Badge
                                    variant='outline'
                                    className={cn(
                                      'border border-dashed',
                                      getHealthBand(selectedMold) ===
                                        'healthy' &&
                                        'border-emerald-500/40 text-emerald-600',
                                      getHealthBand(selectedMold) ===
                                        'warning' &&
                                        'border-amber-500/40 text-amber-600',
                                      getHealthBand(selectedMold) ===
                                        'critical' &&
                                        'border-rose-500/40 text-rose-600'
                                    )}
                                  >
                                    Health {selectedMold.health_score}%
                                  </Badge>
                                  <Badge
                                    variant='outline'
                                    className='uppercase'
                                  >
                                    {selectedMold.cost_allocation_method}
                                  </Badge>
                                </div>
                              </div>

                              <Tabs
                                value={moldTab}
                                onValueChange={(value) =>
                                  setMoldTab(value as typeof moldTab)
                                }
                                className='mt-4'
                              >
                                <TabsList className='grid w-full grid-cols-4'>
                                  <TabsTrigger value='details'>
                                    Details
                                  </TabsTrigger>
                                  <TabsTrigger value='usage'>Usage</TabsTrigger>
                                  <TabsTrigger value='allocation'>
                                    Allocation
                                  </TabsTrigger>
                                  <TabsTrigger value='maintenance'>
                                    Maintenance
                                  </TabsTrigger>
                                </TabsList>
                                <TabsContent
                                  value='details'
                                  className='space-y-3 pt-4 text-sm'
                                >
                                  <DetailRow
                                    label='Material & compatibility'
                                    value={`${selectedMold.mold_material} • ${selectedMold.compatibility_cast_materials}`}
                                  />
                                  <DetailRow
                                    label='Cost & allocation'
                                    value={`${currencyFormatter.format(selectedMold.production_cost)} • ${selectedMold.cost_allocation_method} • ${currencyFormatter.format(selectedMold.cost_per_use)} / use`}
                                  />
                                  <DetailRow
                                    label='Usage'
                                    value={`${selectedMold.current_use_count} uses • ${selectedMold.units_per_casting_cycle} units/cycle • ${getLifecycleLabel(selectedMold)}`}
                                  />
                                  <DetailRow
                                    label='Quality'
                                    value={`Avg quality ${selectedMold.average_casting_quality}% • Defect rate ${selectedMold.defect_rate}%`}
                                  />
                                  <DetailRow
                                    label='Storage'
                                    value={`${selectedMold.storage_location} • ${selectedMold.storage_rack_bin}`}
                                  />
                                  <DetailRow
                                    label='Lifecycle'
                                    value={`Created ${formatDate(selectedMold.created_at)} • Last used ${formatDate(selectedMold.last_used_at)} • Next maintenance ${formatDate(selectedMold.next_maintenance_due_date)}`}
                                  />
                                </TabsContent>
                                <TabsContent value='usage' className='pt-4'>
                                  <div className='space-y-3'>
                                    {selectedMold.usage_logs.length > 0 ? (
                                      selectedMold.usage_logs.map((usage) => (
                                        <div
                                          key={usage.id}
                                          className='rounded-md border border-dashed p-3 text-xs'
                                        >
                                          <div className='flex flex-wrap items-center justify-between gap-2'>
                                            <span className='font-medium'>
                                              {usage.units_cast} units •{' '}
                                              {usage.work_order_id}
                                            </span>
                                            <span className='text-muted-foreground'>
                                              {formatDate(
                                                usage.usage_start_time
                                              )}
                                            </span>
                                          </div>
                                          <div className='text-muted-foreground mt-1 flex flex-wrap gap-2'>
                                            <span>
                                              Operator{' '}
                                              {usage.operator.full_name}
                                            </span>
                                            <span>•</span>
                                            <span>
                                              Duration {usage.duration_minutes}m
                                            </span>
                                            <span>•</span>
                                            <span>
                                              Yield {usage.good_units}/
                                              {usage.units_cast} good
                                            </span>
                                          </div>
                                          <div className='text-muted-foreground mt-1'>
                                            {usage.operator_notes}
                                          </div>
                                        </div>
                                      ))
                                    ) : (
                                      <p className='text-muted-foreground text-sm'>
                                        No usage logs recorded.
                                      </p>
                                    )}
                                  </div>
                                </TabsContent>
                                <TabsContent
                                  value='allocation'
                                  className='space-y-3 pt-4 text-xs'
                                >
                                  <DetailRow
                                    label='Cost allocation'
                                    value={`Allocated ${currencyFormatter.format(selectedMold.accumulated_cost_allocated)} • Remaining ${currencyFormatter.format(selectedMold.remaining_cost_to_allocate)}`}
                                  />
                                  <DetailRow
                                    label='Casting totals'
                                    value={`${selectedMold.total_good_castings} good / ${selectedMold.total_defective_castings} defective`}
                                  />
                                  <DetailRow
                                    label='Units per cycle'
                                    value={`${selectedMold.units_per_casting_cycle} units`}
                                  />
                                </TabsContent>
                                <TabsContent
                                  value='maintenance'
                                  className='space-y-3 pt-4 text-sm'
                                >
                                  <DetailRow
                                    label='Next maintenance'
                                    value={formatDate(
                                      selectedMold.next_maintenance_due_date
                                    )}
                                  />
                                  <DetailRow
                                    label='Notes'
                                    value={selectedMold.maintenance_notes}
                                  />
                                  {selectedMold.retired_reason && (
                                    <DetailRow
                                      label='Retirement'
                                      value={`${selectedMold.retired_reason} • ${formatDate(selectedMold.retired_at)}`}
                                    />
                                  )}
                                </TabsContent>
                              </Tabs>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className='text-muted-foreground text-sm'>
                        No artifact selected. Use the gallery or list to choose
                        an artifact.
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Mobile Detail Panel */}
            <Card className='flex flex-col lg:hidden'>
              <CardHeader>
                <CardTitle>Details</CardTitle>
                <CardDescription>
                  Tap an artifact or mold to inspect full specifications.
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                {selectedArtifact ? (
                  <div className='space-y-3 text-sm'>
                    <div>
                      <p className='text-muted-foreground font-mono text-xs'>
                        {selectedArtifact.artifact_code}
                      </p>
                      <h3 className='text-lg font-semibold'>
                        {selectedArtifact.artifact_name}
                      </h3>
                      <p className='text-muted-foreground text-xs'>
                        {selectedArtifact.category} •{' '}
                        {selectedArtifact.storage_location}
                      </p>
                    </div>
                    <div className='flex flex-wrap gap-2'>
                      <Badge
                        className={
                          artifactActivityBadges[
                            getArtifactActivity(selectedArtifact)
                          ]
                        }
                      >
                        {getArtifactActivity(selectedArtifact) === 'active'
                          ? 'Active'
                          : 'Archived'}
                      </Badge>
                      <Badge
                        variant='outline'
                        className={
                          artifactConditionBadges[
                            selectedArtifact.physical_condition
                          ]
                        }
                      >
                        {selectedArtifact.physical_condition}
                      </Badge>
                    </div>
                    <p className='text-muted-foreground text-sm'>
                      {selectedArtifact.description}
                    </p>
                    {selectedMold && (
                      <div className='rounded-md border p-3'>
                        <p className='text-muted-foreground font-mono text-xs'>
                          {selectedMold.mold_number}
                        </p>
                        <h4 className='font-semibold'>
                          {selectedMold.artifact_master}
                        </h4>
                        <div className='mt-2 flex flex-wrap gap-2 text-xs'>
                          <Badge
                            className={moldStatusBadges[selectedMold.status]}
                          >
                            {selectedMold.status}
                          </Badge>
                          <Badge
                            variant='outline'
                            className={cn(
                              'border border-dashed',
                              getHealthBand(selectedMold) === 'healthy' &&
                                'border-emerald-500/40 text-emerald-600',
                              getHealthBand(selectedMold) === 'warning' &&
                                'border-amber-500/40 text-amber-600',
                              getHealthBand(selectedMold) === 'critical' &&
                                'border-rose-500/40 text-rose-600'
                            )}
                          >
                            Health {selectedMold.health_score}%
                          </Badge>
                        </div>
                        <div className='text-muted-foreground mt-3 space-y-1 text-xs'>
                          <p>{getLifecycleLabel(selectedMold)}</p>
                          <p>
                            Last used {formatDate(selectedMold.last_used_at)} •
                            Next maintenance{' '}
                            {formatDate(selectedMold.next_maintenance_due_date)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className='text-muted-foreground text-sm'>
                    No artifact selected. Use the list above to choose one.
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

type AlertColumnProps = {
  title: string
  subtitle: string
  items: { artifact: Artifact; mold: Mold }[]
  empty: string
  iconClassName: string
}

function AlertColumn({
  title,
  subtitle,
  items,
  empty,
  iconClassName,
}: AlertColumnProps) {
  return (
    <div className='rounded-lg border p-4'>
      <div className='space-y-1'>
        <p className='font-semibold'>{title}</p>
        <p className='text-muted-foreground text-xs'>{subtitle}</p>
      </div>
      <Separator className='my-3' />
      <div className='space-y-3'>
        {items.length > 0 ? (
          items.map(({ artifact, mold }) => (
            <div
              key={mold.id}
              className='space-y-1 rounded-md border border-dashed p-3'
            >
              <p className='text-sm font-medium'>{mold.mold_number}</p>
              <div className='text-muted-foreground flex flex-wrap items-center gap-2 text-xs'>
                <span
                  className={cn(
                    'flex items-center gap-1 font-mono',
                    iconClassName
                  )}
                >
                  {mold.mold_number}
                </span>
                <span>•</span>
                <span>{artifact.artifact_name}</span>
                <span>•</span>
                <span>{artifact.category}</span>
                <span>•</span>
                <span>{getLifecycleLabel(mold)}</span>
              </div>
              <div className='flex flex-wrap gap-2 text-xs'>
                <Badge className={moldStatusBadges[mold.status]}>
                  {mold.status}
                </Badge>
                <Badge
                  variant='outline'
                  className={cn(
                    'border border-dashed',
                    getHealthBand(mold) === 'healthy' &&
                      'border-emerald-500/40 text-emerald-600',
                    getHealthBand(mold) === 'warning' &&
                      'border-amber-500/40 text-amber-600',
                    getHealthBand(mold) === 'critical' &&
                      'border-rose-500/40 text-rose-600'
                  )}
                >
                  Health {mold.health_score}%
                </Badge>
              </div>
            </div>
          ))
        ) : (
          <p className='text-muted-foreground text-xs'>{empty}</p>
        )}
      </div>
    </div>
  )
}

type DetailRowProps = {
  label: string
  value: string
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className='flex flex-col gap-1 rounded-md border border-dashed px-3 py-2'>
      <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
        {label}
      </span>
      <span className='text-sm'>{value}</span>
    </div>
  )
}
