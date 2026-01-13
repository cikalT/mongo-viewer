import { create } from 'zustand';

interface UIState {
  selectedDatabase: string | null;
  selectedCollection: string | null;
  sidebarWidth: number;
  viewMode: 'table' | 'json' | 'tree';
  setSelectedDatabase: (database: string | null) => void;
  setSelectedCollection: (collection: string | null) => void;
  setSidebarWidth: (width: number) => void;
  setViewMode: (mode: 'table' | 'json' | 'tree') => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedDatabase: null,
  selectedCollection: null,
  sidebarWidth: 280,
  viewMode: 'table',

  setSelectedDatabase: (database) =>
    set({ selectedDatabase: database, selectedCollection: null }),
  setSelectedCollection: (collection) => set({ selectedCollection: collection }),
  setSidebarWidth: (width) => set({ sidebarWidth: width }),
  setViewMode: (mode) => set({ viewMode: mode }),
}));
