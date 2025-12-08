import { useMemo } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsRfq } from 'client'
import { Button } from '@/components/ui/button'
import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { RfqForm } from './rfq-form'

const route = getRouteApi('/_authenticated/procurement/rfqs/$id/')

export function RfqFormEditRoute() {
  const { id } = route.useParams()

  const navigate = route.useNavigate()

  const { useGetRfqById } = useApi()

  const {
    data: rfq,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetRfqById(id ?? '')

  const currentRfq: ModelsRfq | undefined =
    useMemo(() => {
      return rfq?.data as ModelsRfq
    }, [rfq?.data])

  const handleNavigateBack = () => {
    navigate({
      to: '..',
      search: (prev) => ({ ...prev }),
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
            message='Loading details...'
            className='min-h-[60vh]'
          />
        ) : isError ? (
          <ErrorScreen
            message={error?.message || 'Unable to fetch RFQ'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <div className='space-y-6'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Edit RFQ
                </h2>
                <p className='text-muted-foreground'>
                  Update RFQ information
                </p>
              </div>
              <Button variant='outline' onClick={handleNavigateBack}>
                Cancel
              </Button>
            </div>

            <RfqForm
              rfq={currentRfq}
              mode='edit'
              onSuccess={handleNavigateBack}
            />
          </div>
        )}
      </Main>
    </>
  )
}
