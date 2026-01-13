import { create } from 'zustand';

interface QueryState {
  filter: string;
  sort: string;
  projection: string;
  skip: number;
  limit: number;
  setFilter: (filter: string) => void;
  setSort: (sort: string) => void;
  setProjection: (projection: string) => void;
  setSkip: (skip: number) => void;
  setLimit: (limit: number) => void;
  reset: () => void;
}

const initialState = {
  filter: '{}',
  sort: '{}',
  projection: '{}',
  skip: 0,
  limit: 20,
};

export const useQueryStore = create<QueryState>((set) => ({
  ...initialState,
  setFilter: (filter) => set({ filter, skip: 0 }),
  setSort: (sort) => set({ sort }),
  setProjection: (projection) => set({ projection }),
  setSkip: (skip) => set({ skip }),
  setLimit: (limit) => set({ limit, skip: 0 }),
  reset: () => set(initialState),
}));
