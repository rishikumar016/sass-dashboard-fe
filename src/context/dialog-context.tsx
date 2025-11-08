"use client"

import React, { ReactNode, createContext, useState, useEffect, useCallback } from "react";
import type { DialogType } from "@/components/dialog/dialog-handler";

type DialogOptions = {
  fullScreen?: boolean;
  onClose?: () => void;
  preventEscapeClose?: boolean;
};

type DialogItem<T = any> = {
  id: string;
  type: DialogType;
  data: T | null;
  fullScreen: boolean;
  zIndex: number;
  isClosing: boolean;
  onClose?: () => void;
  preventEscapeClose: boolean;
};

type DialogContextType<T = any> = {
  isOpen: boolean;
  dialogType: DialogType | null;
  dialogData: T | null;
  fullScreen: boolean;
  dialogs: DialogItem[];
  topDialog: DialogItem<T> | null;
  openDialog: (type: DialogType, data?: T | null, options?: DialogOptions) => string;
  closeDialog: () => void;
  closeAllDialogs: () => void;
  closeDialogById: (id: string) => void;
  getDialogData: <D = T>(id?: string) => D | null;
  updateDialogData: <D = T>(id: string, data: D) => void;
};

export const DialogContext = createContext<DialogContextType | null>(null);

export const DialogProvider = <T,>({ children }: { children: ReactNode }) => {
  const [dialogs, setDialogs] = useState<DialogItem[]>([]);

  const BASE_Z_INDEX = 1000;

  // Open dialog with options - returns dialog ID
  const openDialog = useCallback((
    type: DialogType,
    data: T | null = null,
    options: DialogOptions = {}
  ): string => {
    const id = `dialog-${Date.now()}-${Math.random()}`;
    
    const newDialog: DialogItem = {
      id,
      type,
      data,
      fullScreen: options.fullScreen ?? false,
      zIndex: BASE_Z_INDEX + dialogs.length * 10,
      isClosing: false,
      onClose: options.onClose,
      preventEscapeClose: options.preventEscapeClose ?? false,
    };
    
    setDialogs((prev) => [...prev, newDialog]);
    return id;
  }, [dialogs.length]);

  // Close top dialog with animation support
  const closeDialog = useCallback(() => {
    setDialogs((prev) => {
      if (prev.length === 0) return prev;
      
      const topDialog = prev[prev.length - 1];
      
      // Call onClose callback if provided
      topDialog.onClose?.();
      
      // Mark as closing for animation
      const updatedDialogs = [...prev];
      updatedDialogs[updatedDialogs.length - 1] = {
        ...topDialog,
        isClosing: true,
      };
      
      // Remove after animation (adjust timeout to match your animation duration)
      setTimeout(() => {
        setDialogs((current) => current.slice(0, -1));
      }, 150); // 150ms matches typical dialog animation
      
      return updatedDialogs;
    });
  }, []);

  // Close all dialogs
  const closeAllDialogs = useCallback(() => {
    dialogs.forEach((dialog) => dialog.onClose?.());
    setDialogs([]);
  }, [dialogs]);

  // Close specific dialog by ID
  const closeDialogById = useCallback((id: string) => {
    setDialogs((prev) => {
      const dialog = prev.find((d) => d.id === id);
      if (!dialog) return prev;
      
      // Call onClose callback
      dialog.onClose?.();
      
      return prev.filter((d) => d.id !== id);
    });
  }, []);

  // Get dialog data by ID (or top dialog if no ID provided)
  const getDialogData = useCallback(<D = T,>(id?: string): D | null => {
    if (id) {
      const dialog = dialogs.find((d) => d.id === id);
      return (dialog?.data as D) || null;
    }
    const topDialog = dialogs[dialogs.length - 1];
    return (topDialog?.data as D) || null;
  }, [dialogs]);

  // Update dialog data dynamically
  const updateDialogData = useCallback(<D = T,>(id: string, data: D) => {
    setDialogs((prev) =>
      prev.map((dialog) =>
        dialog.id === id ? { ...dialog, data } : dialog
      )
    );
  }, []);

  // Handle escape key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dialogs.length > 0) {
        const topDialog = dialogs[dialogs.length - 1];
        
        // Don't close if preventEscapeClose is true
        if (topDialog.preventEscapeClose) {
          return;
        }
        
        closeDialog();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [dialogs, closeDialog]);

  // Prevent body scroll when dialogs are open
  useEffect(() => {
    if (dialogs.length > 0) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [dialogs.length]);

  const topDialog = dialogs[dialogs.length - 1] || null;

  return (
    <DialogContext.Provider
      value={{
        isOpen: dialogs.length > 0,
        dialogType: topDialog?.type || null,
        dialogData: topDialog?.data || null,
        fullScreen: topDialog?.fullScreen || false,
        dialogs,
        topDialog,
        openDialog,
        closeDialog,
        closeAllDialogs,
        closeDialogById,
        getDialogData,
        updateDialogData,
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