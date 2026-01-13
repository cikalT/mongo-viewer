import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SavedConnection, ServerInfo } from '@/types';

interface ConnectionState {
  connections: SavedConnection[];
  activeConnectionId: string | null;
  serverInfo: ServerInfo | null;
  isConnecting: boolean;
  error: string | null;
  addConnection: (connection: Omit<SavedConnection, 'id' | 'createdAt'>) => string;
  updateConnection: (id: string, updates: Partial<SavedConnection>) => void;
  removeConnection: (id: string) => void;
  setActiveConnection: (id: string | null) => void;
  setServerInfo: (info: ServerInfo | null) => void;
  setIsConnecting: (isConnecting: boolean) => void;
  setError: (error: string | null) => void;
  getActiveConnection: () => SavedConnection | undefined;
}

export const useConnectionStore = create<ConnectionState>()(
  persist(
    (set, get) => ({
      connections: [],
      activeConnectionId: null,
      serverInfo: null,
      isConnecting: false,
      error: null,

      addConnection: (connection) => {
        const id = crypto.randomUUID();
        const newConnection: SavedConnection = {
          ...connection,
          id,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          connections: [...state.connections, newConnection],
        }));
        return id;
      },

      updateConnection: (id, updates) => {
        set((state) => ({
          connections: state.connections.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
      },

      removeConnection: (id) => {
        set((state) => ({
          connections: state.connections.filter((c) => c.id !== id),
          activeConnectionId:
            state.activeConnectionId === id ? null : state.activeConnectionId,
        }));
      },

      setActiveConnection: (id) => {
        if (id) {
          set((state) => ({
            activeConnectionId: id,
            connections: state.connections.map((c) =>
              c.id === id ? { ...c, lastUsedAt: new Date().toISOString() } : c
            ),
          }));
        } else {
          set({ activeConnectionId: null, serverInfo: null });
        }
      },

      setServerInfo: (info) => set({ serverInfo: info }),
      setIsConnecting: (isConnecting) => set({ isConnecting }),
      setError: (error) => set({ error }),

      getActiveConnection: () => {
        const state = get();
        return state.connections.find((c) => c.id === state.activeConnectionId);
      },
    }),
    {
      name: 'mongo-viewer-connections',
      partialize: (state) => ({
        connections: state.connections,
        activeConnectionId: state.activeConnectionId,
      }),
    }
  )
);
