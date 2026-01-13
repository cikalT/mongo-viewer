import { useQuery } from '@tanstack/react-query';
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
