import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CalendarClock,
  GalleryHorizontalEnd,
  Grid3X3,
  ListTree,
  Sparkles,
} from 'lucide-react'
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
import { cn } from '@/lib/utils'
import {
  type Artifact,
  type CapacityBand,
  type Mold,
  type MoldCondition,
  type MoldStatus,
  artifacts,
  categories,
} from './data'

type ManagementView = 'gallery' | 'list' | 'timeline'
type ArtifactStatusFilter = 'all' | Artifact['status']
type MoldStatusFilter = 'all' | MoldStatus | 'critical'

const artifactStatusBadges: Record<Artifact['status'], string> = {
  ACTIVE:
    'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-100',
  ARCHIVED:
    'bg-muted text-muted-foreground border border-muted-foreground/20 dark:bg-muted/40',
  OBSOLETE:
    'bg-rose-500/10 text-rose-600 border border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-100',
}

const moldStatusBadges: Record<MoldStatus, string> = {
  ACTIVE:
    'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-100',
  RESERVED:
    'bg-blue-500/10 text-blue-600 border border-blue-500/30 dark:bg-blue-500/20 dark:text-blue-100',
  IN_USE:
    'bg-indigo-500/10 text-indigo-600 border border-indigo-500/30 dark:bg-indigo-500/20 dark:text-indigo-100',
  WORN_OUT:
    'bg-amber-500/10 text-amber-600 border border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-100',
  RETIRED:
    'bg-muted text-muted-foreground border border-muted-foreground/20 dark:bg-muted/40',
}

const conditionBadges: Record<MoldCondition, string> = {
  NEW: 'bg-blue-500/10 text-blue-600 border border-blue-500/30 dark:bg-blue-500/20 dark:text-blue-100',
  GOOD:
    'bg-emerald-500/10 text-emerald-600 border border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-100',
  WORN:
    'bg-amber-500/10 text-amber-600 border border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-100',
  DAMAGED:
    'bg-rose-500/10 text-rose-600 border border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-100',
}

const capacityBands: Record<CapacityBand, { label: string; bar: string }> = {
  green: {
    label: 'Healthy',
    bar: 'bg-emerald-500',
  },
  yellow: {
    label: 'Worn',
    bar: 'bg-amber-500',
  },
  red: {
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

function getCapacityBand(mold: Mold): CapacityBand {
  const remainingRatio =
    mold.initialCapacity === 0 ? 0 : mold.currentCapacity / mold.initialCapacity
  if (remainingRatio > 0.7) return 'green'
  if (remainingRatio >= 0.3) return 'yellow'
  return 'red'
}

function getCapacityUsedPercent(mold: Mold) {
  if (mold.initialCapacity === 0) return 0
  return Math.min(
    100,
    Math.round(((mold.initialCapacity - mold.currentCapacity) / mold.initialCapacity) * 100)
  )
}

function getCapacityRemainingPercent(mold: Mold) {
  if (mold.initialCapacity === 0) return 0
  return Math.max(
    0,
    Math.round((mold.currentCapacity / mold.initialCapacity) * 100)
  )
}

function getCapacityLabel(mold: Mold) {
  return `${mold.currentCapacity}/${mold.initialCapacity} units (${getCapacityRemainingPercent(mold)}% remaining)`
}

export function ArtifactMoldManagement() {
  const [view, setView] = useState<ManagementView>('gallery')
  const [artifactStatus, setArtifactStatus] = useState<ArtifactStatusFilter>('all')
  const [moldStatus, setMoldStatus] = useState<MoldStatusFilter>('all')
  const [capacityFilter, setCapacityFilter] = useState<'all' | CapacityBand>('all')
  const [categoryFilter, setCategoryFilter] = useState<'all' | string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedArtifactId, setSelectedArtifactId] = useState<string>(
    artifacts[0]?.id ?? ''
  )
  const [selectedMoldId, setSelectedMoldId] = useState<string | null>(
    artifacts[0]?.molds[0]?.id ?? null
  )
  const [artifactTab, setArtifactTab] =
    useState<'specification' | 'molds' | 'history'>('specification')
  const [moldTab, setMoldTab] =
    useState<'details' | 'usage' | 'allocation' | 'maintenance'>('details')

  const filteredArtifacts = useMemo(() => {
    return artifacts
      .map((artifact) => {
        const matchesSearch =
          searchTerm.trim().length === 0 ||
          artifact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          artifact.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          artifact.molds.some((mold) =>
            mold.code.toLowerCase().includes(searchTerm.toLowerCase())
          )

        if (!matchesSearch) return null

        const matchesStatus =
          artifactStatus === 'all' ? true : artifact.status === artifactStatus
        const matchesCategory =
          categoryFilter === 'all' ? true : artifact.category === categoryFilter

        if (!matchesStatus || !matchesCategory) return null

        const filteredMolds = artifact.molds.filter((mold) => {
          const statusMatch =
            moldStatus === 'all'
              ? true
              : moldStatus === 'critical'
                ? getCapacityBand(mold) === 'red'
                : mold.status === moldStatus
          const capacityMatch =
            capacityFilter === 'all' ? true : getCapacityBand(mold) === capacityFilter

          return statusMatch && capacityMatch
        })

        return {
          ...artifact,
          molds: filteredMolds.length === 0 ? artifact.molds : filteredMolds,
        }
      })
      .filter((artifact): artifact is Artifact => artifact !== null)
  }, [artifactStatus, capacityFilter, categoryFilter, moldStatus, searchTerm])

  const selectedArtifact = useMemo(() => {
    const match = filteredArtifacts.find((artifact) => artifact.id === selectedArtifactId)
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
      red: [] as { artifact: Artifact; mold: Mold }[],
      yellow: [] as { artifact: Artifact; mold: Mold }[],
      green: [] as { artifact: Artifact; mold: Mold }[],
    }

    filteredArtifacts.forEach((artifact) => {
      artifact.molds.forEach((mold) => {
        const band = getCapacityBand(mold)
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
                Manage artifact masters, production molds, and lifecycle planning. Track
                capacity, plan replacements, and coordinate allocations in one unified view.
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
              <div className='grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-4'>
                <div className='flex flex-col gap-2'>
                  <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                    Search
                  </span>
                  <Input
                    placeholder='Search artifact or mold...'
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                    Artifact Status
                  </span>
                  <Select
                    value={artifactStatus}
                    onValueChange={(value) =>
                      setArtifactStatus(value as ArtifactStatusFilter)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='All statuses' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All statuses</SelectItem>
                      <SelectItem value='ACTIVE'>Active</SelectItem>
                      <SelectItem value='ARCHIVED'>Archived</SelectItem>
                      <SelectItem value='OBSOLETE'>Obsolete</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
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
                      <SelectItem value='critical'>Critical capacity</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex flex-col gap-2'>
                  <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                    Category
                  </span>
                  <Select
                    value={categoryFilter}
                    onValueChange={(value) => setCategoryFilter(value as 'all' | string)}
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

                <div className='flex flex-col gap-2 md:col-span-2 xl:col-span-4'>
                  <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                    Capacity Health
                  </span>
                  <div className='flex flex-wrap gap-2'>
                    {(['all', 'green', 'yellow', 'red'] as const).map((value) => (
                      <Button
                        key={value}
                        type='button'
                        variant={capacityFilter === value ? 'default' : 'outline'}
                        className={cn(
                          'h-8 rounded-full border-dashed px-3 text-xs',
                          value === 'green' && 'border-emerald-500/40 text-emerald-600',
                          value === 'yellow' && 'border-amber-500/40 text-amber-600',
                          value === 'red' && 'border-rose-500/40 text-rose-600',
                          capacityFilter === value &&
                            value !== 'all' &&
                            'text-white dark:text-white'
                        )}
                        onClick={() => setCapacityFilter(value)}
                      >
                        {value === 'all'
                          ? 'All capacity bands'
                          : capacityBands[value].label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className='flex flex-col gap-2'>
                <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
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
                        Visual overview of artifact masters with mold counts and status.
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
                          (mold) => mold.status === 'ACTIVE'
                        ).length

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
                              'rounded-lg border bg-card p-4 text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                              artifact.id === selectedArtifact?.id &&
                                'border-primary/60 shadow-sm'
                            )}
                          >
                            <div className='flex items-start justify-between gap-3'>
                              <div>
                                <p className='font-mono text-xs text-muted-foreground'>
                                  {artifact.code}
                                </p>
                                <h3 className='mt-1 text-base font-semibold'>
                                  {artifact.name}
                                </h3>
                              </div>
                              <Badge className={artifactStatusBadges[artifact.status]}>
                                {artifact.status}
                              </Badge>
                            </div>
                            <div className='mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground'>
                              <span>{artifact.category}</span>
                              <span>•</span>
                              <span>{artifact.material}</span>
                            </div>
                            <Separator className='my-3' />
                            <dl className='grid gap-2 text-xs'>
                              <div className='flex items-center justify-between'>
                                <dt className='text-muted-foreground'>Versions</dt>
                                <dd className='font-medium'>{artifact.version}</dd>
                              </div>
                              <div className='flex items-center justify-between'>
                                <dt className='text-muted-foreground'>Dimensions</dt>
                                <dd className='font-medium'>{artifact.dimensions}</dd>
                              </div>
                              <div className='flex items-center justify-between'>
                                <dt className='text-muted-foreground'>Weight</dt>
                                <dd className='font-medium'>{artifact.weight} kg</dd>
                              </div>
                              <div className='mt-1 flex items-center justify-between'>
                                <dt className='text-muted-foreground'>Molds</dt>
                                <dd className='font-medium'>
                                  {activeMolds}/{moldCount} active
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
                        Spreadsheet view across artifacts, molds, and lifecycle health.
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
                          <TableHead>Status</TableHead>
                          <TableHead>Designer</TableHead>
                          <TableHead>Molds</TableHead>
                          <TableHead>Latest Mold Health</TableHead>
                          <TableHead>Last Updated</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredArtifacts.map((artifact) => {
                          const newestMold = [...artifact.molds].sort((a, b) => {
                            const aDate = new Date(a.lastUsedDate ?? a.creationDate).getTime()
                            const bDate = new Date(b.lastUsedDate ?? b.creationDate).getTime()
                            return bDate - aDate
                          })[0]

                          return (
                            <TableRow
                              key={artifact.id}
                              data-selected={artifact.id === selectedArtifact?.id}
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
                                  <p className='font-medium'>{artifact.name}</p>
                                  <p className='font-mono text-xs text-muted-foreground'>
                                    {artifact.code}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell>{artifact.category}</TableCell>
                              <TableCell>
                                <Badge className={artifactStatusBadges[artifact.status]}>
                                  {artifact.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className='flex flex-col'>
                                  <span>{artifact.designer}</span>
                                  <span className='text-muted-foreground text-xs'>
                                    {formatDate(artifact.designDate)}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className='flex flex-col text-xs'>
                                  <span>
                                    {artifact.molds.filter((mold) => mold.status === 'ACTIVE').length}{' '}
                                    active
                                  </span>
                                  <span className='text-muted-foreground'>
                                    {artifact.molds.length} total
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                {newestMold ? (
                                  <div className='flex flex-col gap-1'>
                                    <div className='flex items-center gap-2'>
                                      <Badge
                                        className={moldStatusBadges[newestMold.status]}
                                      >
                                        {newestMold.status}
                                      </Badge>
                                      <Badge
                                        variant='outline'
                                        className={conditionBadges[newestMold.condition]}
                                      >
                                        {newestMold.condition}
                                      </Badge>
                                    </div>
                                    <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                                      <span>{getCapacityLabel(newestMold)}</span>
                                    </div>
                                  </div>
                                ) : (
                                  <span className='text-muted-foreground text-sm'>—</span>
                                )}
                              </TableCell>
                              <TableCell>{formatDate(newestMold?.lastUsedDate)}</TableCell>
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
                    <CardTitle>Mold Capacity Timeline</CardTitle>
                    <CardDescription>
                      Monitor remaining capacity and target retirement dates for selected
                      molds.
                    </CardDescription>
                  </div>
                  <span className='text-muted-foreground text-sm'>
                    {timelineEntries.length} mold
                    {timelineEntries.length === 1 ? '' : 's'}
                  </span>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {timelineEntries.map(({ artifact, mold }) => {
                    const band = getCapacityBand(mold)
                    const remainingPercent = getCapacityRemainingPercent(mold)
                    const usedPercent = getCapacityUsedPercent(mold)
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
                          'w-full rounded-md border bg-card p-4 text-left transition hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                          isSelected && 'border-primary/60 shadow-sm'
                        )}
                      >
                        <div className='flex flex-wrap items-start justify-between gap-3'>
                          <div>
                            <p className='font-mono text-xs text-muted-foreground'>
                              {mold.code}
                            </p>
                            <h3 className='font-semibold'>{mold.name}</h3>
                            <p className='mt-1 text-xs text-muted-foreground'>
                              {artifact.name} • {artifact.category}
                            </p>
                          </div>
                          <div className='flex flex-wrap items-center gap-2'>
                            <Badge className={moldStatusBadges[mold.status]}>
                              {mold.status}
                            </Badge>
                            <Badge
                              variant='outline'
                              className={conditionBadges[mold.condition]}
                            >
                              {mold.condition}
                            </Badge>
                            <Badge
                              variant='outline'
                              className={cn(
                                'border border-dashed',
                                band === 'green' && 'border-emerald-500/40 text-emerald-600',
                                band === 'yellow' && 'border-amber-500/40 text-amber-600',
                                band === 'red' && 'border-rose-500/40 text-rose-600'
                              )}
                            >
                              {capacityBands[band].label}
                            </Badge>
                          </div>
                        </div>

                        <div className='mt-4 flex flex-col gap-2'>
                          <div className='relative h-2 w-full overflow-hidden rounded-full bg-muted'>
                            <div
                              className={cn(
                                'h-full transition-all',
                                capacityBands[band].bar
                              )}
                              style={{ width: `${usedPercent}%` }}
                            />
                          </div>
                          <div className='flex flex-wrap items-center justify-between text-xs text-muted-foreground'>
                            <span>
                              {usedPercent}% used • {remainingPercent}% remaining
                            </span>
                            <span>
                              {getCapacityLabel(mold)} • Retire by{' '}
                              {formatDate(mold.expectedRetirementDate)}
                            </span>
                          </div>
                        </div>

                        <div className='mt-4 grid gap-3 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-4'>
                          <div className='flex items-center gap-2'>
                            <CalendarClock className='size-3.5' />
                            <span>Created {formatDate(mold.creationDate)}</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <CalendarClock className='size-3.5' />
                            <span>Last used {formatDate(mold.lastUsedDate)}</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <CalendarClock className='size-3.5' />
                            <span>Next job {mold.allocations[0]?.startDate ? formatDate(mold.allocations[0].startDate) : '—'}</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <AlertTriangle className='size-3.5 text-amber-500' />
                            <span>{mold.maintenanceNotes.at(-1)?.note ?? 'No open notes'}</span>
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
                    <CardTitle>Alerts &amp; Capacity Watchlist</CardTitle>
                    <CardDescription>
                      Track molds nearing capacity thresholds and plan replacements early.
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
                  <AlertColumn
                    title='Critical (<30% remaining)'
                    subtitle='Immediate replacement planning recommended.'
                    iconClassName='text-rose-500'
                    items={alertBuckets.red}
                    empty='No critical capacity molds.'
                  />
                  <AlertColumn
                    title='At Risk (30-70% remaining)'
                    subtitle='Monitor usage and plan staggered replacements.'
                    iconClassName='text-amber-500'
                    items={alertBuckets.yellow}
                    empty='No molds in warning zone.'
                  />
                  <AlertColumn
                    title='Healthy (>70% remaining)'
                    subtitle='Ready for allocation and production.'
                    iconClassName='text-emerald-500'
                    items={alertBuckets.green}
                    empty='No molds currently in healthy capacity.'
                  />
                </CardContent>
              </Card>
            </div>

            <Card className='hidden flex-col lg:flex'>
              <CardHeader>
                <CardTitle>Detail Panel</CardTitle>
                <CardDescription>
                  Inspect artifact specifications, mold lifecycle usage, and maintenance
                  notes.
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
                              <p className='font-mono text-xs text-muted-foreground'>
                                {selectedArtifact.code}
                              </p>
                              <h2 className='text-xl font-semibold'>
                                {selectedArtifact.name}
                              </h2>
                            </div>
                            <Badge className={artifactStatusBadges[selectedArtifact.status]}>
                              {selectedArtifact.status}
                            </Badge>
                          </div>
                          <div className='flex flex-wrap gap-2 text-xs text-muted-foreground'>
                            <span>{selectedArtifact.category}</span>
                            <span>•</span>
                            <span>{selectedArtifact.material}</span>
                            <span>•</span>
                            <span>Version {selectedArtifact.version}</span>
                          </div>
                        </div>

                        <Tabs value={artifactTab} onValueChange={(value) => setArtifactTab(value as typeof artifactTab)}>
                          <TabsList className='grid w-full grid-cols-3'>
                            <TabsTrigger value='specification'>Specification</TabsTrigger>
                            <TabsTrigger value='molds'>Molds</TabsTrigger>
                            <TabsTrigger value='history'>History</TabsTrigger>
                          </TabsList>
                          <TabsContent value='specification' className='space-y-4 pt-4'>
                            <dl className='grid gap-3 text-sm'>
                              <DetailRow label='Designer' value={`${selectedArtifact.designer} • ${formatDate(selectedArtifact.designDate)}`} />
                              <DetailRow label='Dimensions' value={selectedArtifact.dimensions} />
                              <DetailRow label='Weight' value={`${selectedArtifact.weight} kg`} />
                              <DetailRow label='Special features' value={selectedArtifact.features} />
                              <DetailRow label='Description' value={selectedArtifact.description} />
                            </dl>
                          </TabsContent>
                          <TabsContent value='molds' className='space-y-3 pt-4'>
                            <div className='space-y-3'>
                              {selectedArtifact.molds.map((mold) => {
                                const band = getCapacityBand(mold)
                                const isActive = mold.id === selectedMoldId

                                return (
                                  <div
                                    key={mold.id}
                                    className={cn(
                                      'rounded-md border p-4 transition hover:border-primary/50 hover:shadow-sm',
                                      isActive && 'border-primary/60 shadow-sm'
                                    )}
                                  >
                                    <div className='flex items-start justify-between gap-3'>
                                      <div>
                                        <p className='font-mono text-xs text-muted-foreground'>
                                          {mold.code}
                                        </p>
                                        <h3 className='font-semibold'>{mold.name}</h3>
                                      </div>
                                      <div className='flex flex-wrap items-center gap-2'>
                                        <Badge className={moldStatusBadges[mold.status]}>
                                          {mold.status}
                                        </Badge>
                                        <Badge
                                          variant='outline'
                                          className={conditionBadges[mold.condition]}
                                        >
                                          {mold.condition}
                                        </Badge>
                                      </div>
                                    </div>
                                    <div className='mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                                      <span>{mold.type}</span>
                                      <span>•</span>
                                      <span>{mold.material}</span>
                                      <span>•</span>
                                      <span>{capacityBands[band].label}</span>
                                      <span>•</span>
                                      <span>{getCapacityLabel(mold)}</span>
                                    </div>
                                    <div className='mt-4 flex flex-wrap gap-2'>
                                      <Button
                                        type='button'
                                        size='sm'
                                        variant={isActive ? 'default' : 'outline'}
                                        onClick={() => {
                                          setSelectedMoldId(mold.id)
                                          setArtifactTab('molds')
                                          setMoldTab('details')
                                        }}
                                      >
                                        View details
                                      </Button>
                                      <Button type='button' size='sm' variant='outline'>
                                        Allocate mold
                                      </Button>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </TabsContent>
                          <TabsContent value='history' className='space-y-3 pt-4'>
                            <ul className='space-y-3 text-sm'>
                              {selectedArtifact.history.map((entry) => (
                                <li
                                  key={`${entry.date}-${entry.event}`}
                                  className='rounded-md border border-dashed p-3'
                                >
                                  <div className='flex items-center justify-between gap-3'>
                                    <span className='font-medium'>{entry.event}</span>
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

                        {selectedMold && (
                          <div className='space-y-4'>
                            <Separator />
                            <div className='flex items-center justify-between'>
                              <div>
                                <h3 className='text-lg font-semibold'>Selected Mold</h3>
                                <p className='text-muted-foreground text-sm'>
                                  Detailed lifecycle, usage history, and maintenance log.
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
                                  <p className='font-mono text-xs text-muted-foreground'>
                                    {selectedMold.code}
                                  </p>
                                  <h3 className='text-lg font-semibold'>
                                    {selectedMold.name}
                                  </h3>
                                </div>
                                <div className='flex flex-wrap items-center gap-2'>
                                  <Badge className={moldStatusBadges[selectedMold.status]}>
                                    {selectedMold.status}
                                  </Badge>
                                  <Badge
                                    variant='outline'
                                    className={conditionBadges[selectedMold.condition]}
                                  >
                                    {selectedMold.condition}
                                  </Badge>
                                  <Badge variant='outline'>
                                    {getCapacityLabel(selectedMold)}
                                  </Badge>
                                </div>
                              </div>

                              <Tabs
                                value={moldTab}
                                onValueChange={(value) => setMoldTab(value as typeof moldTab)}
                                className='mt-4'
                              >
                                <TabsList className='grid w-full grid-cols-4'>
                                  <TabsTrigger value='details'>Details</TabsTrigger>
                                  <TabsTrigger value='usage'>Usage</TabsTrigger>
                                  <TabsTrigger value='allocation'>Allocation</TabsTrigger>
                                  <TabsTrigger value='maintenance'>Maintenance</TabsTrigger>
                                </TabsList>
                                <TabsContent value='details' className='space-y-3 pt-4 text-sm'>
                                  <DetailRow
                                    label='Type & material'
                                    value={`${selectedMold.type.replace('_', ' ')} • ${selectedMold.material}`}
                                  />
                                  <DetailRow
                                    label='Work center'
                                    value={selectedMold.assignedWorkCenter}
                                  />
                                  <DetailRow
                                    label='Storage location'
                                    value={selectedMold.location}
                                  />
                                  <DetailRow
                                    label='Capacity'
                                    value={getCapacityLabel(selectedMold)}
                                  />
                                  <DetailRow
                                    label='Units produced'
                                    value={`${selectedMold.unitsProduced} units`}
                                  />
                                  <DetailRow
                                    label='Cost'
                                    value={`${currencyFormatter.format(selectedMold.creationCost)} • ${currencyFormatter.format(selectedMold.costPerUnit)} / unit`}
                                  />
                                  <DetailRow
                                    label='Lifecycle'
                                    value={`Created ${formatDate(selectedMold.creationDate)} • Last used ${formatDate(selectedMold.lastUsedDate)} • Retirement ${formatDate(selectedMold.expectedRetirementDate)}`}
                                  />
                                </TabsContent>
                                <TabsContent value='usage' className='pt-4'>
                                  <div className='space-y-3'>
                                    {selectedMold.usageHistory.map((usage) => (
                                      <div
                                        key={`${usage.date}-${usage.workOrder}`}
                                        className='rounded-md border border-dashed p-3 text-xs'
                                      >
                                        <div className='flex flex-wrap items-center justify-between gap-2'>
                                          <span className='font-medium'>
                                            {usage.quantity} units • {usage.workOrder}
                                          </span>
                                          <span className='text-muted-foreground'>
                                            {formatDate(usage.date)}
                                          </span>
                                        </div>
                                        <div className='mt-1 flex flex-wrap gap-2 text-muted-foreground'>
                                          <span>Operator {usage.operator}</span>
                                          <span>•</span>
                                          <span>Duration {usage.duration}</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </TabsContent>
                                <TabsContent value='allocation' className='pt-4'>
                                  <div className='space-y-3 text-xs'>
                                    {selectedMold.allocations.length > 0 ? (
                                      selectedMold.allocations.map((allocation) => (
                                        <div
                                          key={`${allocation.workOrder}-${allocation.startDate}`}
                                          className='rounded-md border border-dashed p-3'
                                        >
                                          <div className='flex flex-wrap items-center justify-between gap-2'>
                                            <span className='font-medium'>
                                              {allocation.workOrder} • {allocation.quantity} units
                                            </span>
                                            <Badge variant='outline'>
                                              {allocation.status.replace('_', ' ')}
                                            </Badge>
                                          </div>
                                          <div className='mt-1 text-muted-foreground'>
                                            {formatDate(allocation.startDate)} →{' '}
                                            {formatDate(allocation.plannedEnd)}
                                          </div>
                                        </div>
                                      ))
                                    ) : (
                                      <p className='text-muted-foreground text-sm'>
                                        No upcoming allocations for this mold.
                                      </p>
                                    )}
                                  </div>
                                </TabsContent>
                                <TabsContent value='maintenance' className='pt-4'>
                                  <div className='space-y-3'>
                                    {selectedMold.maintenanceNotes.length > 0 ? (
                                      selectedMold.maintenanceNotes.map((note) => (
                                        <div
                                          key={`${note.date}-${note.note}`}
                                          className='rounded-md border border-dashed p-3 text-xs'
                                        >
                                          <div className='flex items-center justify-between gap-2'>
                                            <span className='font-medium'>{note.note}</span>
                                            <span className='text-muted-foreground'>
                                              {formatDate(note.date)}
                                            </span>
                                          </div>
                                        </div>
                                      ))
                                    ) : (
                                      <p className='text-muted-foreground text-sm'>
                                        No maintenance notes recorded.
                                      </p>
                                    )}
                                  </div>
                                </TabsContent>
                              </Tabs>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className='text-muted-foreground text-sm'>
                        No artifact selected. Use the gallery or list to choose an artifact.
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
                      <p className='font-mono text-xs text-muted-foreground'>
                        {selectedArtifact.code}
                      </p>
                      <h3 className='text-lg font-semibold'>{selectedArtifact.name}</h3>
                      <p className='text-muted-foreground text-xs'>
                        {selectedArtifact.category} • {selectedArtifact.material}
                      </p>
                    </div>
                    <div className='flex flex-wrap gap-2'>
                      <Badge className={artifactStatusBadges[selectedArtifact.status]}>
                        {selectedArtifact.status}
                      </Badge>
                      <Badge variant='outline'>Version {selectedArtifact.version}</Badge>
                    </div>
                    <p className='text-muted-foreground text-sm'>
                      {selectedArtifact.description}
                    </p>
                    {selectedMold && (
                      <div className='rounded-md border p-3'>
                        <p className='font-mono text-xs text-muted-foreground'>
                          {selectedMold.code}
                        </p>
                        <h4 className='font-semibold'>{selectedMold.name}</h4>
                        <div className='mt-2 flex flex-wrap gap-2 text-xs'>
                          <Badge className={moldStatusBadges[selectedMold.status]}>
                            {selectedMold.status}
                          </Badge>
                          <Badge
                            variant='outline'
                            className={conditionBadges[selectedMold.condition]}
                          >
                            {selectedMold.condition}
                          </Badge>
                        </div>
                        <div className='mt-3 space-y-1 text-xs text-muted-foreground'>
                          <p>{getCapacityLabel(selectedMold)}</p>
                          <p>
                            Last used {formatDate(selectedMold.lastUsedDate)} • Retire by{' '}
                            {formatDate(selectedMold.expectedRetirementDate)}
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
            <div key={mold.id} className='space-y-1 rounded-md border border-dashed p-3'>
              <p className='text-sm font-medium'>{mold.name}</p>
              <div className='flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                <span className={cn('flex items-center gap-1 font-mono', iconClassName)}>
                  {mold.code}
                </span>
                <span>•</span>
                <span>{artifact.name}</span>
                <span>•</span>
                <span>{getCapacityLabel(mold)}</span>
              </div>
              <div className='flex flex-wrap gap-2 text-xs'>
                <Badge className={moldStatusBadges[mold.status]}>{mold.status}</Badge>
                <Badge variant='outline' className={conditionBadges[mold.condition]}>
                  {mold.condition}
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
      <span className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
        {label}
      </span>
      <span className='text-sm'>{value}</span>
    </div>
  )
}

