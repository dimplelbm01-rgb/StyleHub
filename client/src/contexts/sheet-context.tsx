import React, { createContext, useContext, useState, ReactNode } from 'react';

interface SheetContextType {
  openSheets: Set<string>;
  openSheet: (id: string) => void;
  closeSheet: (id: string) => void;
  isSheetOpen: (id: string) => boolean;
}

const SheetContext = createContext<SheetContextType | undefined>(undefined);

export const useSheetContext = () => {
  const context = useContext(SheetContext);
  if (!context) {
    throw new Error('useSheetContext must be used within a SheetProvider');
  }
  return context;
};

interface SheetProviderProps {
  children: ReactNode;
}

export const SheetProvider: React.FC<SheetProviderProps> = ({ children }) => {
  const [openSheets, setOpenSheets] = useState<Set<string>>(new Set());

  const openSheet = (id: string) => {
    setOpenSheets(prev => {
      const newSet = new Set(prev);
      // Close all other sheets when opening a new one
      newSet.clear();
      newSet.add(id);
      return newSet;
    });
  };

  const closeSheet = (id: string) => {
    setOpenSheets(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  const isSheetOpen = (id: string) => {
    return openSheets.has(id);
  };

  return (
    <SheetContext.Provider value={{ openSheets, openSheet, closeSheet, isSheetOpen }}>
      {children}
    </SheetContext.Provider>
  );
};