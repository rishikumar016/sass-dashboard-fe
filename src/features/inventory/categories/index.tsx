import { useMemo } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsCategory } from 'client'

import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { CategoriesPrimaryButtons } from './components/categories-primary-buttons'
import { CategoriesTable } from './components/categories-table'
import { buildCategoryTree } from './utils/tree'

const route = getRouteApi('/_authenticated/inventory/categories')

export function Categories() {
  const { useCategories, useItems } = useApi()
  const {
    data: categoriesData,
    isLoading,
    isError,
    error,
    refetch,
  } = useCategories()
  const { data: itemsData } = useItems()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const categories: ModelsCategory[] = Array.isArray(categoriesData?.data)
    ? (categoriesData.data as ModelsCategory[])
    : []

  const items = Array.isArray(itemsData?.data) ? itemsData.data : []

  const categoryTree = useMemo(
    () => buildCategoryTree(categories).roots,
    [categories]
  )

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
          <LoadingScreen message='Loading users...' className='min-h-[60vh]' />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Failed to load users'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <>
            <div className='flex flex-wrap items-end justify-between gap-2'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Category List
                </h2>
                <p className='text-muted-foreground'>
                  Manage your categories here.
                </p>
              </div>
              <CategoriesPrimaryButtons />
            </div>
            <CategoriesTable
              data={categoryTree}
              search={search}
              navigate={navigate}
              view={search.view ?? 'list'}
              items={items}
            />
          </>
        )}
      </Main>
    </>
  )
}
