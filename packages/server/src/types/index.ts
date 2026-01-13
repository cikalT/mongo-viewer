import { MongoClient, Db } from 'mongodb';
import { Request } from 'express';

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

export interface MongoRequest extends Request {
  mongoClient?: MongoClient;
  connectionString?: string;
}
