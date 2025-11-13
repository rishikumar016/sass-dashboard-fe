import { useEffect, useMemo, useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsDepartment } from '@varaha-erp/typescript-sdk'
import { cn } from '@/lib/utils'
import { useDialog } from '@/context/dialog-context'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { DepartmentHierarchyPanel } from './components/department-hierarchy-panel'
import { DepartmentWorkspace } from './components/department-workspace'
import { DepartmentsPrimaryButtons } from './components/departments-primary-buttons'
import { TreeDepartmentsTable } from './components/tree-departments-table'
import { users as mockedUsers } from './data/users'
import {
  buildDepartmentTree,
  createDepartmentUserMap,
  filterDepartmentTree,
  flattenDepartmentNodes,
  type DepartmentNode,
  type StatusFilter,
} from './utils/tree'

const route = getRouteApi('/_authenticated/departments/')

export function Departments() {
  const { useDepartments } = useApi()
  const {
    data: departmentsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useDepartments()

  const search = route.useSearch()
  const navigate = route.useNavigate()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<
    string | null
  >(null)

  const departments: ModelsDepartment[] = Array.isArray(departmentsData?.data)
    ? (departmentsData.data as ModelsDepartment[])
    : []

  const { openDialog } = useDialog()

  const { roots, nodeMap } = useMemo(
    () => buildDepartmentTree(departments),
    [departments]
  )
  const allNodes = useMemo(() => flattenDepartmentNodes(roots), [roots])
  const filteredNodes = useMemo(
    () => filterDepartmentTree(roots, searchTerm, statusFilter),
    [roots, searchTerm, statusFilter]
  )
  const filteredIds = useMemo(() => {
    const ids = new Set<string>()
    flattenDepartmentNodes(filteredNodes).forEach((node) => ids.add(node.id))
    return ids
  }, [filteredNodes])

  useEffect(() => {
    if (!selectedDepartmentId && roots.length > 0) {
      setSelectedDepartmentId(roots[0].id)
    }
  }, [roots, selectedDepartmentId])

  useEffect(() => {
    if (
      selectedDepartmentId &&
      !nodeMap.has(selectedDepartmentId) &&
      roots.length > 0
    ) {
      setSelectedDepartmentId(roots[0].id)
    }
  }, [nodeMap, roots, selectedDepartmentId])

  useEffect(() => {
    if (filteredIds.size === 0) {
      setSelectedDepartmentId(null)
      return
    }

    if (
      selectedDepartmentId &&
      filteredIds.size > 0 &&
      !filteredIds.has(selectedDepartmentId)
    ) {
      setSelectedDepartmentId(filteredIds?.values().next().value ?? null)
    } else if (!selectedDepartmentId) {
      setSelectedDepartmentId(filteredIds?.values().next().value ?? null)
    }
  }, [filteredIds, selectedDepartmentId])

  const usersByDepartment = useMemo(
    () => createDepartmentUserMap(nodeMap, mockedUsers),
    [nodeMap]
  )

  const userCounts = useMemo(() => {
    const map = new Map<string, number>()
    usersByDepartment.forEach((list, key) => {
      map.set(key, list.length)
    })
    return map
  }, [usersByDepartment])

  const stats = useMemo(() => {
    const totalDepartments = departments.length
    const activeDepartments = departments.filter(
      (dept) => dept.is_active ?? true
    ).length
    const averageDepth =
      allNodes.length > 0
        ? allNodes.reduce((acc, node) => acc + node.level, 0) / allNodes.length
        : 0

    return {
      totalDepartments,
      activeDepartments,
      averageDepth,
    }
  }, [departments, allNodes])

  const selectedNode: DepartmentNode | null = selectedDepartmentId
    ? (nodeMap.get(selectedDepartmentId) ?? null)
    : null

  const pagination = (
    departmentsData as unknown as { pagination?: { total_items?: number } }
  )?.pagination

  const totalItems = pagination?.total_items ?? departments.length

  const handleAddSubDepartment = (node: DepartmentNode) => {
    openDialog('departmentsAdd', {
      mode: 'add',
      parentId: node.id,
      parentName: node.name,
    })
  }

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {isLoading ? (
          <LoadingScreen
            message='Loading departments...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load departments'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-col gap-6'>
              <div className='flex flex-wrap items-start justify-between gap-4'>
                <div className='space-y-2'>
                  <div className='flex flex-wrap items-center gap-3'>
                    <h1 className='text-3xl font-semibold tracking-tight'>
                      Department Management
                    </h1>
                    <Badge variant='outline' className='rounded-full px-3 py-1'>
                      {stats.activeDepartments} active /{' '}
                      {stats.totalDepartments} total
                    </Badge>
                    <Badge
                      variant='secondary'
                      className='rounded-full px-3 py-1'
                    >
                      Avg depth {stats.averageDepth.toFixed(1)}
                    </Badge>
                  </div>
                  <p className='text-muted-foreground max-w-2xl text-sm'>
                    Orchestrate your organizational structure, assign people,
                    and monitor the health of each department in a unified
                    workspace.
                  </p>
                </div>
                <div className='flex flex-wrap items-center gap-2'>
                  <DepartmentsPrimaryButtons />
                </div>
              </div>

              <div
                className={cn(
                  'grid gap-4',
                  'lg:grid-cols-[minmax(320px,380px)_1fr]',
                  'xl:grid-cols-[minmax(360px,420px)_1fr]'
                )}
                // className='flex flex-1 flex-col gap-4 sm:gap-6'
              >
                <Card>
                  <CardContent>
                    <TreeDepartmentsTable
                      data={roots}
                      search={search}
                      navigate={navigate}
                      selectedId={selectedDepartmentId}
                      onSelect={setSelectedDepartmentId}
                    />
                  </CardContent>
                </Card>
                {/* <TreeDepartmentsTable
                  data={roots}
                  search={search}
                  navigate={navigate}
                /> */}
                {/* <DepartmentHierarchyPanel
                  nodes={roots}
                  rawNodes={allNodes}
                  selectedId={selectedDepartmentId}
                  onSelect={(id) => setSelectedDepartmentId(id)}
                  searchTerm={searchTerm}
                  onSearchTermChange={setSearchTerm}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  userCounts={userCounts}
                /> */}

                <DepartmentWorkspace
                  selectedNode={selectedNode}
                  userCounts={userCounts}
                  usersByDepartment={usersByDepartment}
                  stats={stats}
                  onAddSubDepartment={handleAddSubDepartment}
                  onRefresh={() => refetch()}
                />
              </div>
              {/* <p className='text-muted-foreground text-xs'>
                Showing {allNodes.length} departments (API total: {totalItems}).
                Adjust filters or search to refine the view.
              </p> */}
            </div>
          </>
        )}
      </Main>
    </>
  )
}
