export interface SavedConnection {
  id: string;
  name: string;
  connectionString: string;
  color?: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface ServerInfo {
  version: string;
  gitVersion?: string;
  modules?: string[];
  platform?: string;
}

export interface Database {
  name: string;
  sizeOnDisk: number;
  empty: boolean;
}

export interface Collection {
  name: string;
  type: string;
  documentCount?: number;
  size?: number;
  avgDocumentSize?: number;
  storageSize?: number;
  indexes?: number;
}

export interface DocumentResult {
  documents: any[];
  totalCount: number;
  skip: number;
  limit: number;
  hasMore: boolean;
}

export interface QueryParams {
  filter?: Record<string, any>;
  projection?: Record<string, any>;
  sort?: Record<string, any>;
  skip?: number;
  limit?: number;
}
