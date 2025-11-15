'use client'

import { cn } from '@/lib/utils'
import { useSheet } from '@/context/sheet-context'
import { Sheet, SheetContent } from '@/components/sheet/sheet'
import { UserListSheet } from '@/features/departments/components/user-list-sheet'

export type SheetType = 'userListSheet'
type SheetConfig = {
  component: React.ComponentType
  contentClassName?: string
}

const sheetConfigs: Record<SheetType, SheetConfig> = {
  userListSheet: {
    component: UserListSheet,
    contentClassName: 'sm:max-w-[700px]',
  },
}

export const SheetHandler = () => {
  const { isOpen, closeSheet, sheetType } = useSheet()

  const sheetConfig = sheetType
    ? sheetConfigs[sheetType as SheetType]
    : undefined
  const SheetContentComponent = sheetConfig?.component

  return (
    <Sheet open={isOpen} onOpenChange={closeSheet}>
      <SheetContent
        className={cn(
          'w-full max-w-none border px-4 py-4',
          sheetConfig?.contentClassName,
          !sheetType && 'hidden'
        )}
      >
        {SheetContentComponent && (
          <div className='w-full overflow-y-auto'>
            <SheetContentComponent />
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
