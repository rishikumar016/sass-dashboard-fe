"use client"

import React, { ReactNode, createContext, useState } from "react";
import type { DialogType } from "@/components/dialog/dialog-handler";

type DialogItem<T = any> = {
  id: string;
  type: DialogType;
  data: T | null;
  fullScreen?: boolean;
};

type DialogContextType<T = any> = {
  isOpen: boolean;
  dialogType: DialogType | null;
  dialogData: T | null;
  fullScreen: boolean;
  dialogs: DialogItem[];
  openDialog: (type: DialogType, data?: T, fullScreen?: boolean) => void;
  closeDialog: () => void;
  closeAllDialogs: () => void;
  closeDialogById: (id: string) => void;
};

export const DialogContext = createContext<DialogContextType | null>(null);

export const DialogProvider = <T,>({ children }: { children: ReactNode }) => {
  const [dialogs, setDialogs] = useState<DialogItem[]>([]);
  const [accumulatedData, setAccumulatedData] = useState<T[]>([]);

  const openDialog = (
    type: DialogType,
    data: T | null = null,
    fullScreen: boolean = false
  ) => {
    const newDialog: DialogItem = {
      id: `dialog-${Date.now()}-${Math.random()}`,
      type,
      data,
      fullScreen,
    };
    setDialogs((prev) => [...prev, newDialog]);
    
    // Accumulate data in array - append new data to existing array
    if (data !== null) {
      setAccumulatedData((prev) => [...prev, data]);
    }
  };

  const closeDialog = () => {
    setDialogs((prev) => {
      if (prev.length === 0) return prev;
      const newDialogs = prev.slice(0, -1);
      // Remove the last item from accumulated data when closing the last dialog
      setAccumulatedData((prevData) => prevData.slice(0, newDialogs.length));
      return newDialogs;
    });
  };

  const closeAllDialogs = () => {
    setDialogs([]);
    setAccumulatedData([]);
  };

  const closeDialogById = (id: string) => {
    setDialogs((prev) => {
      const index = prev.findIndex((dialog) => dialog.id === id);
      if (index === -1) return prev;
      
      const newDialogs = prev.filter((dialog) => dialog.id !== id);
      // Update accumulated data to match remaining dialogs
      setAccumulatedData((prevData) => 
        prevData.filter((_, i) => i !== index)
      );
      return newDialogs;
    });
  };

  const topDialog = dialogs[dialogs.length - 1] || null;

  return (
    <DialogContext.Provider
      value={{
        isOpen: dialogs.length > 0,
        dialogType: topDialog?.type || null,
        dialogData: accumulatedData.length > 0 ? accumulatedData : (topDialog?.data || null),
        fullScreen: topDialog?.fullScreen || false,
        dialogs,
        openDialog,
        closeDialog,
        closeAllDialogs,
        closeDialogById,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
};

export const useDialog = () => {
  const context = React.useContext(DialogContext);
  if (!context) {
    throw new Error("useDialog must be used within a DialogProvider");
  }
  return context;
};