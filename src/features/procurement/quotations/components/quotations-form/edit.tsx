import { useMemo } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useApi } from '@/api'
import { ModelsVendorQuotation } from 'client'

import { Button } from '@/components/ui/button'
import { ConfigDrawer } from '@/components/config-drawer'
import { ErrorScreen } from '@/components/error-screen'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { LoadingScreen } from '@/components/loading-screen'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { QuotationForm } from './quotations-form'

const route = getRouteApi('/_authenticated/procurement/quotations/$id/')

export function QuotationFormEditRoute() {
  const { id } = route.useParams()

  const navigate = route.useNavigate()

  const { useGetQuotationById } = useApi()

  const {
    data: quotation,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetQuotationById(id ?? '')

  const currentQuotation: ModelsVendorQuotation | undefined = useMemo(() => {
    return quotation?.data as ModelsVendorQuotation
  }, [quotation?.data])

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
            message={error?.message || 'Unable to fetch Quotation'}
            onRetry={() => refetch()}
            className='min-h-[60vh]'
          />
        ) : (
          <div className='space-y-6'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
              <div>
                <h2 className='text-2xl font-bold tracking-tight'>
                  Edit Quotation
                </h2>
                <p className='text-muted-foreground'>
                  Update Quotation information
                </p>
              </div>
              <Button variant='outline' onClick={handleNavigateBack}>
                Cancel
              </Button>
            </div>

            <QuotationForm
              quotation={currentQuotation}
              mode='edit'
              onSuccess={handleNavigateBack}
            />
          </div>
        )}
      </Main>
    </>
  )
}
