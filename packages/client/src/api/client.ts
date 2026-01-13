import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useConnectionStore } from '@/stores/connection-store';

const api: AxiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const activeConnection = useConnectionStore.getState().getActiveConnection();
  if (activeConnection) {
    config.headers['X-Connection-String'] = activeConnection.connectionString;
  }
  return config;
});

export const connectionApi = {
  connect: (connectionString: string) =>
    api.post('/connect', {}, { headers: { 'X-Connection-String': connectionString } }),
  disconnect: () => api.delete('/disconnect'),
  getServerInfo: () => api.get('/server-info'),
};

export const databaseApi = {
  list: () => api.get('/databases'),
  getStats: (name: string) => api.get(`/databases/${name}/stats`),
  create: (name: string, collectionName?: string) =>
    api.post('/databases', { name, collectionName }),
  drop: (name: string) => api.delete(`/databases/${name}`),
};

export const collectionApi = {
  list: (database: string) => api.get(`/databases/${database}/collections`),
  getStats: (database: string, collection: string) =>
    api.get(`/databases/${database}/collections/${collection}/stats`),
  create: (database: string, name: string, options?: any) =>
    api.post(`/databases/${database}/collections`, { name, options }),
  drop: (database: string, name: string) =>
    api.delete(`/databases/${database}/collections/${name}`),
  rename: (database: string, name: string, newName: string) =>
    api.patch(`/databases/${database}/collections/${name}`, { newName }),
};

export const documentApi = {
  find: (database: string, collection: string, params?: {
    filter?: string;
    projection?: string;
    sort?: string;
    skip?: number;
    limit?: number;
  }) => api.get(`/databases/${database}/collections/${collection}/documents`, { params }),

  count: (database: string, collection: string, filter?: any) =>
    api.post(`/databases/${database}/collections/${collection}/count`, { filter }),

  insert: (database: string, collection: string, document: any) =>
    api.post(`/databases/${database}/collections/${collection}/documents`, { document }),

  insertMany: (database: string, collection: string, documents: any[]) =>
    api.post(`/databases/${database}/collections/${collection}/documents`, { documents }),

  update: (database: string, collection: string, id: string, document: any, replace?: boolean) =>
    api.put(`/databases/${database}/collections/${collection}/documents/${id}`, { document, replace }),

  delete: (database: string, collection: string, id: string) =>
    api.delete(`/databases/${database}/collections/${collection}/documents/${id}`),

  deleteMany: (database: string, collection: string, filter: string) =>
    api.delete(`/databases/${database}/collections/${collection}/documents`, { params: { filter } }),
};

export const indexApi = {
  list: (database: string, collection: string) =>
    api.get(`/databases/${database}/collections/${collection}/indexes`),

  create: (database: string, collection: string, keys: Record<string, number | string>, options?: {
    name?: string;
    unique?: boolean;
    sparse?: boolean;
    background?: boolean;
    expireAfterSeconds?: number;
  }) => api.post(`/databases/${database}/collections/${collection}/indexes`, { keys, options }),

  drop: (database: string, collection: string, indexName: string) =>
    api.delete(`/databases/${database}/collections/${collection}/indexes/${indexName}`),
};

export const aggregationApi = {
  execute: (database: string, collection: string, pipeline: string, options?: {
    allowDiskUse?: boolean;
    maxTimeMS?: number;
  }) => api.post(`/databases/${database}/collections/${collection}/aggregate`, { pipeline, options }),

  explain: (database: string, collection: string, pipeline: string) =>
    api.post(`/databases/${database}/collections/${collection}/aggregate/explain`, { pipeline }),
};

export const schemaApi = {
  analyze: (database: string, collection: string, sampleSize?: number) =>
    api.get(`/databases/${database}/collections/${collection}/schema`, {
      params: { sampleSize },
    }),
};

export const exportApi = {
  export: (database: string, collection: string, format: 'json' | 'csv', filter?: string) =>
    api.get(`/databases/${database}/collections/${collection}/export`, {
      params: { format, filter },
      responseType: 'blob',
    }),

  import: (database: string, collection: string, documents: string, format: 'json' | 'csv') =>
    api.post(`/databases/${database}/collections/${collection}/import`, { documents, format }),
};

export default api;
