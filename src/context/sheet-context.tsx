'use client'

import React, { createContext, ReactNode, useState } from 'react'

import type { SheetType } from '@/components/sheet/sheet-handler'

type SheetContextType<T = any> = {
  isOpen: boolean
  sheetType: SheetType | null
  sheetData: T
  fullScreen: boolean
  openSheet: (type: SheetType, data?: T) => void
  closeSheet: () => void
}

export const SheetContext = createContext<SheetContextType | null>(null)

export const SheetProvider = <T,>({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [sheetType, setSheetType] = useState<SheetType | null>(null)
  const [sheetData, setSheetData] = useState<T | null>(null)
  const [fullScreen, setFullScreen] = useState<boolean>(false)

  const openSheet = (type: SheetType, data: T | null = null) => {
    setIsOpen(true)
    setSheetType(type)
    setSheetData(data)
  }

  const closeSheet = () => {
    setIsOpen(false)
    setSheetType(null)
    setSheetData(null)
    setFullScreen(false)
  }

  return (
    <SheetContext.Provider
      value={{
        isOpen,
        sheetType,
        sheetData,
        fullScreen,
        openSheet,
        closeSheet,
      }}
    >
      {children}
    </SheetContext.Provider>
  )
}
export const useSheet = () => {
  const context = React.useContext(SheetContext)
  if (!context) {
    throw new Error('useSheet must be used within a SheetProvider')
  }
  return context
}
