import { MongoClient, Db } from 'mongodb';

export interface ConnectionInfo {
  connectionString: string;
  client: MongoClient;
  lastUsed: Date;
}

export interface ApiError {
  message: string;
  code?: string;
  status: number;
}
