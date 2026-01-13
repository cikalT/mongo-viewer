import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentApi } from '@/api/client';
import { useConnectionStore } from '@/stores/connection-store';
import { useQueryStore } from '@/stores/query-store';

export function useDocuments(database: string | null, collection: string | null) {
  const { activeConnectionId } = useConnectionStore();
  const { filter, sort, projection, skip, limit } = useQueryStore();

  return useQuery({
    queryKey: ['documents', activeConnectionId, database, collection, filter, sort, projection, skip, limit],
    queryFn: async () => {
      if (!database || !collection) return null;
      const response = await documentApi.find(database, collection, {
        filter: filter !== '{}' ? filter : undefined,
        sort: sort !== '{}' ? sort : undefined,
        projection: projection !== '{}' ? projection : undefined,
        skip,
        limit,
      });
      return response.data;
    },
    enabled: !!activeConnectionId && !!database && !!collection,
  });
}

export function useInsertDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      database,
      collection,
      document,
    }: {
      database: string;
      collection: string;
      document: Record<string, unknown>;
    }) => {
      const response = await documentApi.insert(database, collection, document);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useUpdateDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      database,
      collection,
      filter,
      update,
    }: {
      database: string;
      collection: string;
      filter: Record<string, unknown>;
      update: Record<string, unknown>;
    }) => {
      const id = filter._id;
      let idString: string;

      if (typeof id === 'object' && id !== null && '$oid' in id) {
        idString = (id as { $oid: string }).$oid;
      } else {
        idString = String(id);
      }

      const response = await documentApi.update(database, collection, idString, update, true);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      database,
      collection,
      filter,
    }: {
      database: string;
      collection: string;
      filter: Record<string, unknown>;
    }) => {
      const id = filter._id;
      let idString: string;

      if (typeof id === 'object' && id !== null && '$oid' in id) {
        idString = (id as { $oid: string }).$oid;
      } else {
        idString = String(id);
      }

      const response = await documentApi.delete(database, collection, idString);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}
