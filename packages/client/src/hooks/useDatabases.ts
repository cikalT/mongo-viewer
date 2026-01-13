import { useQuery } from '@tanstack/react-query';
import { databaseApi, collectionApi } from '@/api/client';
import { useConnectionStore } from '@/stores/connection-store';

export function useDatabases() {
  const { activeConnectionId } = useConnectionStore();

  return useQuery({
    queryKey: ['databases', activeConnectionId],
    queryFn: async () => {
      const response = await databaseApi.list();
      return response.data.databases;
    },
    enabled: !!activeConnectionId,
  });
}

export function useCollections(database: string | null) {
  const { activeConnectionId } = useConnectionStore();

  return useQuery({
    queryKey: ['collections', activeConnectionId, database],
    queryFn: async () => {
      if (!database) return [];
      const response = await collectionApi.list(database);
      return response.data.collections;
    },
    enabled: !!activeConnectionId && !!database,
  });
}
