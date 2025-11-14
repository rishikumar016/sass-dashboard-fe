import { useMemo } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsDepartment } from '@varaha-erp/typescript-sdk'
import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { DepartmentsPrimaryButtons } from './components/departments-primary-buttons'
import { DepartmentsTable } from './components/departments-table'
import { buildDepartmentTree } from './utils/tree'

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

  const departments: ModelsDepartment[] = Array.isArray(departmentsData?.data)
    ? (departmentsData.data as ModelsDepartment[])
    : []

  const departmentTree = useMemo(
    () => buildDepartmentTree(departments).roots,
    [departments]
  )

  console.log(departmentTree)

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
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Department List
                </h2>
                <p className='text-muted-foreground'>
                  Manage your departments here.
                </p>
              </div>
              <DepartmentsPrimaryButtons />
            </div>
            <DepartmentsTable
              data={departmentTree}
              search={search}
              navigate={navigate}
            />
          </>
        )}
      </Main>
    </>
  )
}
