import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { indexApi } from '@/api/client';
import { useConnectionStore } from '@/stores/connection-store';

export function useIndexes(database: string | null, collection: string | null) {
  const { activeConnectionId } = useConnectionStore();

  return useQuery({
    queryKey: ['indexes', activeConnectionId, database, collection],
    queryFn: async () => {
      if (!database || !collection) return null;
      const response = await indexApi.list(database, collection);
      return response.data;
    },
    enabled: !!activeConnectionId && !!database && !!collection,
  });
}

export function useCreateIndex() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      database,
      collection,
      keys,
      options,
    }: {
      database: string;
      collection: string;
      keys: Record<string, number | string>;
      options?: {
        name?: string;
        unique?: boolean;
        sparse?: boolean;
        background?: boolean;
        expireAfterSeconds?: number;
      };
    }) => {
      const response = await indexApi.create(database, collection, keys, options);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indexes'] });
    },
  });
}

export function useDropIndex() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      database,
      collection,
      indexName,
    }: {
      database: string;
      collection: string;
      indexName: string;
    }) => {
      const response = await indexApi.drop(database, collection, indexName);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indexes'] });
    },
  });
}
