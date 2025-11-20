import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'
import { ModelsItem } from '@varaha-erp/typescript-sdk'
import { getInventoryItemsByIdOptions } from '@varaha-erp/typescript-sdk/@tanstack/react-query.gen'
import { ArrowLeftIcon, PencilIcon } from 'lucide-react'
import { getCookie } from '@/lib/cookies'
import { Button } from '@/components/ui/button'
import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { InventoryItemForm } from './inventory-item-form'
import { ItemView } from './item-view'

const route = getRouteApi('/_authenticated/inventory/items/$id')

export function InventoryItemFormRoute() {
  const { id } = route.useParams()
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const isEditMode = search.type === 'edit' && !!id
  const isViewMode = !!id && !search.type
  const shouldFetchItem = Boolean(
    id && id !== 'new' && (isEditMode || isViewMode)
  )

  const {
    data: item,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    ...getInventoryItemsByIdOptions({
      path: {
        id: id ?? '',
      },
      headers: {
        Authorization: `Bearer ${getCookie('verp_access_token')}`,
      },
    }),
    enabled: shouldFetchItem,
  })

  const currentItem: ModelsItem | undefined = useMemo(() => {
    if (!shouldFetchItem) return undefined
    return item?.data as ModelsItem
  }, [item?.data, shouldFetchItem])
  //   const currentItem = isEditMode
  //     ? items.find((item) => item.id === id)
  //     : undefined

  const handleNavigateBack = () => {
    navigate({ to: '..' })
  }

  const pageTitle = isEditMode ? 'Edit Item' : 'Create Item'
  const pageSubtitle = isEditMode
    ? 'Update inventory item information'
    : 'Add a new item to the catalog'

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
            message='Loading item details...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Unable to fetch items'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : // View mode
        isViewMode && !currentItem ? (
          <ErrorScreen
            message='Item not found'
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : isViewMode ? (
          <div className='space-y-6'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Item Details
                </h2>
                <p className='text-muted-foreground'>
                  View complete item information
                </p>
              </div>
              <div className='flex gap-2'>
                <Link to='.' search={{ type: 'edit' }}>
                  <Button variant='outline'>
                    <PencilIcon className='h-4 w-4' />
                    <span>Edit</span>
                  </Button>
                </Link>
                <Button variant='outline' onClick={handleNavigateBack}>
                  <ArrowLeftIcon className='h-4 w-4' />
                  <span>Back to List</span>
                </Button>
              </div>
            </div>

            {currentItem && <ItemView item={currentItem} />}
          </div>
        ) : isEditMode && !currentItem ? (
          <ErrorScreen
            message='Item not found'
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <div className='space-y-6'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  {pageTitle}
                </h2>
                <p className='text-muted-foreground'>{pageSubtitle}</p>
              </div>
              <Button variant='outline' onClick={handleNavigateBack}>
                Cancel
              </Button>
            </div>

            <InventoryItemForm
              item={currentItem}
              mode={isEditMode ? 'edit' : 'add'}
              onSuccess={handleNavigateBack}
            />
          </div>
        )}
      </Main>
    </>
  )
}
