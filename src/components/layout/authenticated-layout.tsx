import { Outlet } from '@tanstack/react-router'

import { getCookie } from '@/lib/cookies'
import { cn } from '@/lib/utils'
import { DialogProvider } from '@/context/dialog-context'
import { LayoutProvider } from '@/context/layout-provider'
import { SearchProvider } from '@/context/search-provider'
import { SheetProvider } from '@/context/sheet-context'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { DialogHandler } from '@/components/dialog/dialog-handler'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { SkipToMain } from '@/components/skip-to-main'

import { SheetHandler } from '../sheet/sheet-handler'

type AuthenticatedLayoutProps = {
  children?: React.ReactNode
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const defaultOpen = getCookie('sidebar_state') !== 'false'
  return (
    <DialogProvider>
      <SheetProvider>
        <SheetHandler />
        <DialogHandler />
        <SearchProvider>
          <LayoutProvider>
            <SidebarProvider defaultOpen={defaultOpen}>
              <SkipToMain />
              <AppSidebar />
              <SidebarInset
                className={cn(
                  // Set content container, so we can use container queries
                  '@container/content',

                  // If layout is fixed, set the height
                  // to 100svh to prevent overflow
                  'has-[[data-layout=fixed]]:h-svh',

                  // If layout is fixed and sidebar is inset,
                  // set the height to 100svh - spacing (total margins) to prevent overflow
                  'peer-data-[variant=inset]:has-[[data-layout=fixed]]:h-[calc(100svh-(var(--spacing)*4))]'
                )}
              >
                {children ?? <Outlet />}
              </SidebarInset>
            </SidebarProvider>
          </LayoutProvider>
        </SearchProvider>
      </SheetProvider>
    </DialogProvider>
  )
}
