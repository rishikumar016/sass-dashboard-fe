import * as React from 'react'

import { Logo } from '@/assets/logo'
import { SidebarMenu, SidebarMenuItem } from '@/components/ui/sidebar'

type TeamSwitcherProps = {
  teams: {
    name: string
    logo: React.ElementType
    plan: string
  }[]
}

export function TeamSwitcher(_: TeamSwitcherProps) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className='flex items-center gap-3 px-2 group-data-[collapsible=icon]:gap-0'>
          <div className='text-sidebar-foreground flex size-8 items-center justify-center rounded-lg'>
            <Logo className='size-6' />
          </div>
          <div className='flex flex-col leading-tight group-data-[collapsible=icon]:hidden'>
            <span className='text-sm font-semibold'>Varaha_ERP</span>
            <span className='text-muted-foreground text-xs'>v1.0.2</span>
          </div>
        </div>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
