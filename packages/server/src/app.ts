import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectionMiddleware } from './middleware/connection.js';
import connectionsRouter from './routes/connections.js';
import databasesRouter from './routes/databases.js';
import collectionsRouter from './routes/collections.js';
import documentsRouter from './routes/documents.js';
import indexesRouter from './routes/indexes.js';
import aggregationRouter from './routes/aggregation.js';
import schemaRouter from './routes/schema.js';
import exportRouter from './routes/export.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Connection routes (don't need the middleware)
app.use('/api', connectionsRouter);

// Routes that need MongoDB connection
app.use('/api', connectionMiddleware, databasesRouter);
app.use('/api', connectionMiddleware, collectionsRouter);
app.use('/api', connectionMiddleware, documentsRouter);
app.use('/api', connectionMiddleware, indexesRouter);
app.use('/api', connectionMiddleware, aggregationRouter);
app.use('/api', connectionMiddleware, schemaRouter);
app.use('/api', connectionMiddleware, exportRouter);

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({
    message: err.message || 'Internal server error',
    status: 500,
  });
});

export default app;
