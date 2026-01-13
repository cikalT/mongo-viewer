import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectionsRouter from './routes/connections.js';
import databasesRouter from './routes/databases.js';
import collectionsRouter from './routes/collections.js';
import documentsRouter from './routes/documents.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api', connectionsRouter);
app.use('/api', databasesRouter);
app.use('/api', collectionsRouter);
app.use('/api', documentsRouter);

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({
    message: err.message || 'Internal server error',
    status: 500,
  });
});

export default app;
