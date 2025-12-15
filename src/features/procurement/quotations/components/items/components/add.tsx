import { getRouteApi } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

// import { QuotationItemForm } from './quotation-item-form'

// import { InventoryItemForm } from './inventory-item-form'

const route = getRouteApi(
  '/_authenticated/procurement/quotations/$id/items/add'
)

export function QuotationItemsFormAddRoute() {
  const navigate = route.useNavigate()

  const handleNavigateBack = () => {
    navigate({ to: '..', search: (prev) => ({ ...prev }) })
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
                Add Item to Quotation
              </h2>
              <p className='text-muted-foreground'>
                Add a new item to the Quotation
              </p>
            </div>
            <Button variant='outline' onClick={handleNavigateBack}>
              Cancel
            </Button>
          </div>

          {/* <QuotationItemForm /> */}
        </div>
      </Main>
    </>
  )
}
