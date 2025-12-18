import { getRouteApi } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

import { PoForm } from './po-form'

const route = getRouteApi('/_authenticated/procurement/purchase-orders/add')

export function PoFormAddRoute() {
  const navigate = route.useNavigate()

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
        <div className='space-y-6'>
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <div>
              <h2 className='text-2xl font-bold tracking-tight'>
                Create Purchase Order
              </h2>
              <p className='text-muted-foreground'>
                Submit a new purchase order
              </p>
            </div>
            <Button variant='outline' onClick={handleNavigateBack}>
              Cancel
            </Button>
          </div>

          <PoForm mode='add' onSuccess={handleNavigateBack} />
        </div>
      </Main>
    </>
  )
}
