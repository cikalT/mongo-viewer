import { Response, NextFunction } from 'express';
import { connectionPool } from '../services/connection-pool.js';
import { MongoRequest } from '../types/index.js';

export async function connectionMiddleware(
  req: MongoRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const connectionString = req.headers['x-connection-string'] as string;

  if (!connectionString) {
    res.status(400).json({
      message: 'Missing X-Connection-String header',
      status: 400,
    });
    return;
  }

  try {
    const client = await connectionPool.getConnection(connectionString);
    req.mongoClient = client;
    req.connectionString = connectionString;
    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to connect to MongoDB';
    res.status(500).json({
      message,
      status: 500,
    });
  }
}
